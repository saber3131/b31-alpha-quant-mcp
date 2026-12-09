"""Zero-dependency Python 3 client for B31 Alpha Intelligence & B31 Cross-Chain Bridge."""
import json
import os
import urllib.request
from typing import Any, Dict, Optional


class B31AlphaClient:
    def __init__(self, api_key: Optional[str] = None, base_url: str = "https://b31.si/Alpha") -> None:
        self.api_key = (api_key or os.environ.get("B31_ALPHA_API_KEY") or "").strip()
        self.base_url = base_url.rstrip("/")

    def _req(self, url: str, payload: Optional[Dict[str, Any]] = None, headers: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        hdrs = {"User-Agent": "b31-alpha-python/1.0"}
        if headers:
            hdrs.update(headers)
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        if data is not None:
            hdrs["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data, headers=hdrs, method="POST" if data else "GET")
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))

    def public_feed(self) -> Dict[str, Any]:
        return self._req(f"{self.base_url}/api/public-feed")

    def live_signals(self) -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError("Set B31_ALPHA_API_KEY or subscribe at https://b31.si/Alpha/#pricing")
        return self._req(f"{self.base_url}/api/v1/signals", headers={"Authorization": f"Bearer {self.api_key}"})

    def bridge_quote(
        self,
        origin_chain_id: int = 1,
        dest_chain_id: int = 8453,
        amount_wei: str = "100000000000000000",
    ) -> Dict[str, Any]:
        return self._req(
            "https://b31.si/Bridge/api/quote",
            payload={
                "user": "0x000000000000000000000000000000000000dEaD",
                "originChainId": origin_chain_id,
                "destinationChainId": dest_chain_id,
                "originCurrency": "0x0000000000000000000000000000000000000000",
                "destinationCurrency": "0x0000000000000000000000000000000000000000",
                "amount": amount_wei,
                "tradeType": "EXACT_INPUT",
            },
        )


if __name__ == "__main__":
    cli = B31AlphaClient()
    feed = cli.public_feed()
    print("Engine:", feed.get("engine"))
    print("Active positions:", (feed.get("regime") or {}).get("active_positions_count"))
    print("Top-3 teaser:", json.dumps(feed.get("top_signals_teaser"), indent=2))
