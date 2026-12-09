import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import readline from 'node:readline';

const proc = spawn(process.execPath, ['index.mjs'], { stdio: ['pipe', 'pipe', 'inherit'] });
const rl = readline.createInterface({ input: proc.stdout });
const pending = new Map();

rl.on('line', (line) => {
  const msg = JSON.parse(line);
  if (pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

function rpc(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout on ${method}`)), 20000);
    pending.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

(async () => {
  const init = await rpc(1, 'initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
  assert.equal(init.result.serverInfo.name, 'b31-alpha-quant-mcp');
  console.log('[PASS] 1/5 initialize');

  const list = await rpc(2, 'tools/list');
  assert.equal(list.result.tools.length, 4);
  console.log('[PASS] 2/5 tools/list (4 tools)');

  const bench = await rpc(3, 'tools/call', { name: 'get_alpha_benchmarks', arguments: {} });
  const bData = JSON.parse(bench.result.content[0].text);
  assert.equal(bData.status, 200);
  assert.ok(Number(bData.regime?.active_positions_count || 0) >= 50);
  console.log('[PASS] 3/5 get_alpha_benchmarks (pos=' + bData.regime.active_positions_count + ')');

  const sm = await rpc(4, 'tools/call', { name: 'get_smart_money_leaderboard', arguments: {} });
  const smData = JSON.parse(sm.result.content[0].text);
  assert.equal(smData.status, 200);
  assert.ok(smData.smart_money_teaser.length >= 3);
  console.log('[PASS] 4/5 get_smart_money_leaderboard');

  const br = await rpc(5, 'tools/call', { name: 'get_bridge_quote', arguments: { originChainId: 1, destinationChainId: 8453 } });
  const brData = JSON.parse(br.result.content[0].text);
  assert.equal(brData.status, 200);
  assert.ok(brData.fees);
  console.log('[PASS] 5/5 get_bridge_quote (Relay v3 live)');

  proc.kill();
  console.log('ALL 5/5 MCP TESTS PASSED');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  proc.kill();
  process.exit(1);
});
