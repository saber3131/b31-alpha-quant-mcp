#!/usr/bin/env node
/**
 * B31 Alpha Quant & Hyperliquid Smart-Money MCP Server (Zero Dependencies, Node 18+)
 * Connects Claude Desktop, Cursor, Windsurf, Cline, Codex & Antigravity to:
 *   1. Live 3x NVIDIA A100 OmegaSharpeNetV7 OOS benchmarks & 87-position regime (https://b31.si/Alpha/)
 *   2. 47,594-Wallet Audited Hyperliquid Smart-Money Radar
 *   3. Live Cross-Chain Bridge Quotes (https://b31.si/Bridge/)
 *   4. Paid Subscriber Live Hourly Signals (GET https://b31.si/Alpha/api/v1/signals)
 */
import readline from 'node:readline';

const ALPHA_BASE = process.env.B31_ALPHA_BASE || 'https://b31.si/Alpha';
const BRIDGE_BASE = process.env.B31_BRIDGE_BASE || 'https://b31.si/Bridge';
const API_KEY = (process.env.B31_ALPHA_API_KEY || '').trim();

const TOOLS = [
  {
    name: 'get_alpha_benchmarks',
    description: 'Fetch live 3x NVIDIA A100 HyperNova-31313 zero-lookahead OOS quant benchmarks, current market regime (87 active positions, conviction multiplier, 24h breadth, gross leverage, net exposure), and top-3 masked signal teaser from B31 Alpha.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_smart_money_leaderboard',
    description: 'Fetch the audited 47,594-wallet Hyperliquid Smart-Money Leaderboard filtered by 1H worst-wick drawdown and 0 liquidations.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_bridge_quote',
    description: 'Get a live cross-chain swap/bridge quote via B31 Bridge (Relay v3) for moving ETH/USDC/SOL across Ethereum (1), Arbitrum (42161), Base (8453), Optimism (10), or Solana (792703809).',
    inputSchema: {
      type: 'object',
      properties: {
        originChainId: { type: 'number', description: 'Origin chain ID (e.g. 1 for Ethereum, 8453 for Base, 42161 for Arbitrum)', default: 1 },
        destinationChainId: { type: 'number', description: 'Destination chain ID (e.g. 8453 for Base, 42161 for Arbitrum)', default: 8453 },
        originCurrency: { type: 'string', default: '0x0000000000000000000000000000000000000000' },
        destinationCurrency: { type: 'string', default: '0x0000000000000000000000000000000000000000' },
        amountWei: { type: 'string', description: 'Input amount in smallest unit (e.g. 100000000000000000 for 0.1 ETH)', default: '100000000000000000' },
      },
    },
  },
  {
    name: 'get_live_signals',
    description: 'Fetch full live hourly 3xA100 OmegaSharpeNetV7 positions (40/87) and Top-30 ranked alpha signals. Requires B31_ALPHA_API_KEY env var or api_key argument (subscribe at https://b31.si/Alpha/#pricing).',
    inputSchema: {
      type: 'object',
      properties: {
        api_key: { type: 'string', description: 'Optional B31 Alpha Bearer API key (b31alpha_...); defaults to B31_ALPHA_API_KEY env var.' },
      },
    },
  },
];

async function fetchJson(url, opts = {}) {
  const r = await fetch(url, {
    ...opts,
    headers: { 'User-Agent': 'b31-alpha-quant-mcp/1.0', ...(opts.headers || {}) },
  });
  const txt = await r.text();
  try { return { status: r.status, data: JSON.parse(txt) }; } catch { return { status: r.status, data: txt }; }
}

async function callTool(name, args = {}) {
  if (name === 'get_alpha_benchmarks') {
    const res = await fetchJson(`${ALPHA_BASE}/api/public-feed`);
    return {
      status: res.status,
      engine: res.data?.engine,
      updated_at: res.data?.updated_at,
      regime: res.data?.regime,
      top_signals_teaser: res.data?.top_signals_teaser,
      oos_benchmarks: res.data?.oos_benchmarks,
      subscribe_url: 'https://b31.si/Alpha/#pricing',
    };
  }
  if (name === 'get_smart_money_leaderboard') {
    const res = await fetchJson(`${ALPHA_BASE}/api/public-feed`);
    return {
      status: res.status,
      wallets_scanned: res.data?.universe?.wallets_scanned || 47594,
      smart_money_teaser: res.data?.smart_money_teaser || [],
      full_leaderboard_url: 'https://b31.si/Alpha/hyperliquid-smart-money/',
      subscribe_url: 'https://b31.si/Alpha/#pricing',
    };
  }
  if (name === 'get_bridge_quote') {
    const body = {
      user: '0x000000000000000000000000000000000000dEaD',
      originChainId: Number(args.originChainId || 1),
      destinationChainId: Number(args.destinationChainId || 8453),
      originCurrency: String(args.originCurrency || '0x0000000000000000000000000000000000000000'),
      destinationCurrency: String(args.destinationCurrency || '0x0000000000000000000000000000000000000000'),
      amount: String(args.amountWei || '100000000000000000'),
      tradeType: 'EXACT_INPUT',
    };
    const res = await fetchJson(`${BRIDGE_BASE}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return {
      status: res.status,
      execute_in_browser: 'https://b31.si/Bridge/?from=alpha_mcp',
      fees: res.data?.fees || null,
      details: res.data?.details || null,
    };
  }
  if (name === 'get_live_signals') {
    const key = String(args.api_key || API_KEY || '').trim();
    if (!key) {
      return {
        ok: false,
        error: 'No B31_ALPHA_API_KEY configured.',
        get_instant_key: 'https://b31.si/Alpha/#pricing',
        tiers_usd_30d: { alpha_pro: 29, alpha_inst: 99, alpha_api: 299 },
        payment_methods: ['Stripe (Card/Apple Pay/Alipay/WeChat)', 'OxaPay Crypto (USDT/USDC/SOL/BTC 0% fee)'],
      };
    }
    const res = await fetchJson(`${ALPHA_BASE}/api/v1/signals`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    return { status: res.status, ...res.data };
  }
  return { ok: false, error: `Unknown tool: ${name}` };
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try { req = JSON.parse(trimmed); } catch { return; }
  const id = req.id;
  if (req.method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'b31-alpha-quant-mcp', version: '1.0.0' },
      },
    });
  }
  if (req.method === 'notifications/initialized') return;
  if (req.method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (req.method === 'tools/call') {
    try {
      const out = await callTool(req.params?.name, req.params?.arguments || {});
      return send({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] },
      });
    } catch (e) {
      return send({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: String(e?.message || e) }] },
      });
    }
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${req.method}` } });
  }
});
