# Read-only multi-provider market intelligence — release contract

Scope: Crypto, Stocks, FX and Gold research/signals only. New integrations must not connect brokers, request wallets or exchange trading credentials, place orders, enable LIVE trading or modify the ledger. Existing execution components and safeguards remain untouched; this document does not authorize their activation.

## Data roles
| Source | Permitted use in this release | Activation |
|---|---|---|
| Existing Binance spot market-data endpoint | Exact spot candle research; no broker connection | Existing read-only endpoint |
| Existing CoinGecko router | Aggregated context, not exchange candles | Existing router; verify source quality |
| CoinMarketCap | ID-based listings, market cap, volume, aggregate quotes and eligible aggregate OHLCV | Existing reference contract; external credentials, endpoint and display rights must be verified |
| CoinGlass | Derivatives context: open interest, funding, liquidations and positioning; instrument-specific OHLC only when licensed and exact contract matches | Not connected |
| Co-Invest / Liquid | Secondary mark-price, positioning, news and technical context; marks are not spot/equity cash prices | Connected in ChatGPT only; backend not connected |
| Licensed cash-equity / FX / gold feed | Exact instrument quotes and candles, trading session and delayed-data disclosure | Not connected |

Do not substitute derivatives mark prices for spot, stock CFD/perpetual for cash equity, aggregated crypto candles for exchange-specific candles, or different quote currencies. CoinMarketCap and CoinGlass are complementary, not interchangeable. Provider outage must never generate imaginary prices or confidence.

## Low-load implementation
The public market overview and signal inspection now share researchCandleReader: a maximum of 3 concurrent distinct requests per browser runtime, coalesced identical symbol/timeframe requests, 32-entry bounded memory cache, 15-second successful cache, 20-second failed-request cooldown, and 3.5-second fetch deadline. It rejects malformed, stale, synthetic and non-spot payloads. This is a client-side display optimization only, not a global provider quota or new signal-engine integration.

For future backend adapters: one shared server-side scheduler, batch where permitted, deduplicate by exact instrument and capability, cap per-provider concurrency and monthly credits, bounded LRU cache, exponential backoff with jitter and Retry-After, no unbounded polling or retry storms. Start with at most 20 tracked crypto symbols, selected equity/FX/gold watchlist; subscribe only to visible charts and approved research jobs. Proposed cadence: metadata 10–30 min, derivatives/positioning 1–5 min, news 5–15 min, candles on close plus quote updates only when supported. Adjust to subscribed plan, exchange sessions and measured load. No automatic paid upgrade.

Keep instrument identifier, venue, market type, currency, interval, provider, observation and receipt timestamps, data quality and permission scope. Fail closed on stale, wrong-symbol, missing or unlicensed data. Display stale age when showing last known observations; suppress fresh signal generation when required data is invalid. No cross-provider price stitching. No API keys in browser, repo or logs.

## External documentation
- CoinMarketCap: https://coinmarketcap.com/api/documentation/ and https://coinmarketcap.com/api/pricing/
- CoinGlass: https://docs.coinglass.com/reference/getting-started-with-your-api and https://docs.coinglass.com/reference/plans-and-permissions
- Liquid: https://www.liquid.trade/coinvest-docs (confirm backend access, scopes and redistribution directly with provider).

Release blockers: provider-specific entitlements and credentials, integration tests with genuine observations, independent review, all CI gates, authenticated visual acceptance. Do not remove security gates to release. No deployment or AI Studio synchronization from this branch until accepted.
