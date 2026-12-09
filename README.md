# B31 Alpha Quant & Hyperliquid Smart-Money MCP Server

Zero-dependency **Model Context Protocol (MCP) Server** & **Python SDK** connecting Claude Desktop, Cursor, Windsurf, Cline, Codex, and custom trading agents to **B31 Alpha Intelligence (HyperNova-31313 v7.0 TITAN)**.

- **Live Terminal**: [https://b31.si/Alpha/](https://b31.si/Alpha/)
- **47,594-Wallet Smart-Money Radar**: [https://b31.si/Alpha/hyperliquid-smart-money/](https://b31.si/Alpha/hyperliquid-smart-money/)
- **HIP-3 Stocks/Oil/Metals Quant Signals**: [https://b31.si/Alpha/hip3-quant-signals/](https://b31.si/Alpha/hip3-quant-signals/)
- **OpenAPI 3.1 Spec**: [https://b31.si/Alpha/openapi.json](https://b31.si/Alpha/openapi.json)
- **Cross-Chain Bridge (ETH / USDC / SOL -> Hyperliquid / Base / Arbitrum)**: [https://b31.si/Bridge/?from=alpha_mcp](https://b31.si/Bridge/?from=alpha_mcp)

## What You Get

| Tool | Auth Required | Live Data Returned |
|---|---|---|
| `get_alpha_benchmarks` | None (Free) | 3×A100 purged walk-forward OOS benchmarks, live 87-position market regime (`conviction_mult`, `mkt_breadth_24h`, `gross_leverage`, `net_exposure`), and top-3 directional teaser |
| `get_smart_money_leaderboard` | None (Free) | Audited 47,594-wallet Hyperliquid Smart-Money Radar filtered by 1H worst-wick drawdown and 0 liquidations |
| `get_bridge_quote` | None (Free) | Live cross-chain Relay v3 quote across Ethereum, Arbitrum, Base, Optimism, and Solana |
| `get_live_signals` | `B31_ALPHA_API_KEY` | Hourly live 3×A100 `OmegaSharpeNetV7` portfolio weights & Top-30 ranked signals across 97 Crypto Perps, 30 HIP-3 Stocks/Oil/Metals & 35 US ETFs |

## 30-Second Setup (Claude Desktop / Cursor / Windsurf / Cline)

```json
{
  "mcpServers": {
    "b31-alpha-quant": {
      "command": "node",
      "args": ["/path/to/b31-alpha-quant-mcp/index.mjs"],
      "env": {
        "B31_ALPHA_API_KEY": "b31alpha_OPTIONAL_FOR_PAID_SIGNALS"
      }
    }
  }
}
```

## Python Quant Bot Quickstart

```python
from b31_alpha_client import B31AlphaClient

cli = B31AlphaClient(api_key="b31alpha_YOUR_KEY")
print(cli.public_feed()["regime"])
signals = cli.live_signals()["data"]["ranked_signals_top30"]
for s in signals[:5]:
    print(s["symbol"], s["side"], s["target_weight"], s["alpha_score"])
```

## Pricing (Zero Auto-Renewal · Stripe & 0%-Fee Crypto)

- **Alpha Pro (`$29` / 30 days)**: Hourly Top-10 signals + macro regime + Top-10 Smart-Money digest
- **Institutional (`$99` / 30 days)**: Full 97 Crypto + 30 HIP-3 + 35 US ETF weights + Top-25 Smart-Money Radar + 12-scenario Kelly parameters
- **Quant Webhook API (`$299` / 30 days)**: High-rate execution bot polling + priority desk support + 431-model AI bonus credits
- **30% Affiliate Partner Program**: Append `?ref=aff_<your_handle>` to `https://b31.si/Alpha/`

> *Informational quantitative research signals only — not individualized financial advice. Perpetual derivatives involve substantial risk of loss.*
