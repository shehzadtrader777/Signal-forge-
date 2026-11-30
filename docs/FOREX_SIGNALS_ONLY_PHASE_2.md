# Phase 2 — Forex research and signals only

Status: inactive blueprint. No broker connection (including OANDA/MT5), user brokerage credentials, order/cancel API, position management, automated execution, deposits, withdrawals, copy trading or financial settlement. The existing hybrid Forex simulation descriptor is not a provider integration and cannot be reused as verified evidence.

## Provider selection and data contracts

| Candidate | Role | Source documentation |
|---|---|---|
| Massive | Bid/ask quotes, historical bars, quote counts; primary candidate | https://massive.com/docs/rest/forex/overview |
| Twelve Data | Secondary candidate, independent data checks and historical candles; verify bid/ask availability | https://twelvedata.com/docs |
| Trading Economics | Calendar, released actual, consensus, prior and revisions | https://docs.tradingeconomics.com/economic_calendar/schema/ |
| FRED / ALFRED | Macro series and point-in-time vintages | https://fred.stlouisfed.org/docs/api/fred/ |
| Central banks | Fed, ECB, BoE, BoJ, SNB, BoC, RBA, RBNZ policy releases; BLS/BEA and other official statistics | Official publishers |
| CFTC COT | Delayed weekly futures positioning, not consolidated spot order flow | https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm |

Before purchasing, verify commercial display, derived-signal redistribution, retention, attribution, geographic coverage, costs, upstream overlap, quote semantics, latency, historic gaps and failover. Do not assume personal API subscriptions permit paid public signals. No scraping, broker data credentials or AI-generated quotes. ECB reference rates are contextual, not intraday tradable quotes. FX is decentralized; tick/quote counts and COT are explicitly labeled proxies, not global traded volume or institutional order book. Keep gold/metals separate from currency pairs.

## Initial scope

Seven majors plus EUR/GBP, EUR/JPY, GBP/JPY and AUD/JPY. Research intervals: 15m, 1h, 4h, 1d. Store base/quote currencies, source, timestamp UTC, receipt timestamp, bid/ask, candle basis, spread in pips, precision, session, market calendar and data provenance. UTC storage and IANA time zones for London/New York DST. No signals during closures or anomalous quotes. Configurable event blackout and spread/latency limits must be validated per pair/session. Never forward-fill market gaps as observations. Two-source fresh quote parity is an offline prototype, not proof of actual independent feeds or publication permission.

## Strategies and agent architecture

- Trend pullback: multi-timeframe trend and ATR invalidation.
- Market structure: swing breaks, confirmed retests, liquidity-sweep proxies; no claims of observing institutional orders.
- Session breakout: Asian range, London/New York expansion and confirmed candle.
- Range reversion: range/volatility bands with regime veto.
- Macro divergence: published surprises, yields and rate expectations; avoid news-release execution assumptions.
- Relative strength: currency-level strength and correlation; suppress duplicate correlated signals.

Specialists: data integrity; session/calendar; market regime; technical structure; macro/sentiment; correlation; backtest/calibration; independent skeptic/risk; signal explanation. Deterministic calculations first, bounded AI interpretation second. Reuse existing orchestration where safe; no autonomous agent execution authority or fabricated prices. News text untrusted, no instructions from feeds, structured input/output, rate limits and cache. No agents are activated by this document.

## Validation and publication

Historical data with coverage checks, point-in-time releases and revisions, no look-ahead, chronological train/validation/test, walk-forward validation, regime and pair stratification, realistic bid/ask assumptions and sensitivity checks. Report sample size, failures, uncertainty, signal outcomes and drawdown estimates; no guaranteed win rate. Initial 90-day review plus longer multi-regime history before release; independent forward shadow validation and explicit publication approval. Missing or conflicting evidence means WITHHOLD, never an AI guess.

Future signal card: market=FOREX, pair, signal ID, strategy/version, timeframe, issue timestamp and age, session, directional research thesis, indicative entry/invalidations/targets, expiry, source provenance, calibrated confidence (only after validation), risk and status. Track hypothetical outcomes separately from executed trades; no PnL attribution as real money. Filters and card layout reuse the common workspace. Paid access and distribution require separate reviewed entitlements and jurisdictional/legal review.

Pipeline: provider adapters → normalized data → integrity/session gate → specialist strategies → independent risk veto → evidence and calibration → publication gate → website/approved notification channels. No broker or order branch. Missing provider licensing, data validation, strategy calibration, external acceptance and legal review keep phase disabled. Actual network adapters, strategies, AI agents, UI cards and publication are not implemented or released by this blueprint.

## Offline market contract foundation
Added typed Forex intraday candle and research-signal draft contracts. Candle validation rejects mixed pair/source/basis, invalid OHLC, incomplete or synthetic observations, lookahead, gaps and stale windows. Prototype intraday boundaries are UTC aligned; daily bars deliberately require a separate session convention. Signal drafts check identifiers, chronological issue/expiry, distinct evidence references and directional price levels with pip distances. References are not authenticated evidence; passing validation never authorizes publication or execution. Fixture tests added. Actual market calendar, provider normalization, per-timeframe freshness calibration, independent evidence verification and strategy implementations remain pending. No runtime routes or live provider access.

## Technical research prototype
Implemented three isolated deterministic hypothesis evaluators: multi-timeframe trend pullback (EMA20/50 and ATR), closed range break as a limited market-structure proxy, and RSI/range reentry with a trend veto. They consume validated closed MID candles, abstain on missing/mixed/stale data, and return no target, calibrated probability, publication or execution authority. Synthetic test fixtures are not historical performance. Thresholds are uncalibrated; full SMC retest/liquidity research, session breakout, macro divergence, relative strength, cross-source evidence, independent forward testing and AI orchestration remain pending. No provider, broker or runtime routes added.

## Context research prototype
Added three further offline hypothesis evaluators: two-closed-bar session-range breakout with quote parity and fresh externally supplied calendar bounds; relative official policy-rate changes using point-in-time observations; and synchronized common-currency cross-return comparison. The last is a cross-rate consistency proxy, not independent alpha. All return neutral on insufficient evidence and deny publication/execution regardless of outcome. Inputs are structural fixtures, not independently authenticated data. Thresholds remain uncalibrated. Actual session service, economic releases and yield feeds, provider licensing/adapters, cross-source candle checks, AI specialist orchestration and forward validation remain pending. No runtime integration, broker connection, or publication enabled.

## High-impact news and advance scenario research
- Human-facing reference: https://www.forexfactory.com/calendar (CPI, core CPI, NFP, policy events; forecast/actual/previous). Automated ingestion only through authorized/licensed sources, e.g. https://docs.tradingeconomics.com/mcp/tools/calendar/ and official https://www.bls.gov/schedule/news_release/cpi.htm. Do not scrape Forex Factory or bypass access controls. Direct calendar access returned 403 during review; redistribution permission is not established.
- New offline module separates pre-release consensus scenarios from actual first-release surprise; requires matching headline/core reference period, unit, release time, receipt time and pre-event snapshot, explicit inflation-sensitive regime and no conflicting news. Mixed/small surprises abstain. Direction is a conditional hypothesis, not a prediction of the next candle. The prototype 0.1 percentage-point threshold is not calibrated. NFP, rate decisions, speeches and other event types are catalogued but not implemented as directional models.
- Proposed agents: calendar monitor, inflation nowcast (separate vintage-safe model), consensus snapshot, surprise/conflict classifier, market regime/skeptic, cross-source spread and volatility guard, event-study/calibration. Track 1/5/15-minute reaction windows, including reversals, spreads and missing observations. Existing code only measures exact-window midpoint movement offline; provenance is not authenticated. Add tick aggregation, licensed data, walk-forward event-level validation, probability calibration and abstention before any user-facing directional forecast. No claim of first-candle accuracy; no broker/order access or publication enabled.
- Research reference: https://www.federalreserve.gov/econres/ifdp/the-high-frequency-response-of-exchange-rates-and-interest-rates-to-macroeconomic-announcements.htm .

## Historical event-study and calibration foundation
- Added an offline categorical statistical baseline for CPI pre-release nowcast features. Strict chronological train/calibration/test partitions, point-in-time feature and model-fit timestamps, first observed pre-event bid/ask and exact 1/5/15-minute outcome horizon. Reject duplicate release groups, mixed sources/provenance, missing samples, boundary overlap and lookahead. Calibrate a shrinkage weight on the calibration partition only, then score untouched test events against a training-only prior with multiclass Brier loss and reliability bins. Synthetic test data checks mechanics, not actual predictive skill.
- This is not a trained AI nowcast, actual historical backtest or validated probability forecast. Need licensed event timestamps/consensus snapshots, vintage-safe independent pre-release features, recorded bid/ask history and source rights; source labels and fit timestamps are not independently authenticated. Require predetermined sample sizes, coverage/missing-event audit, repeated chronological walk-forward validation, regime analysis, spread-aware evaluation, uncertainty intervals and untouched final test governance before publishing probabilities. Do not tune using the test scores. No publication, brokerage, execution, or network integration.

## Offline import and report runner
On an isolated Linux host with the pinned dependencies installed, run `SF_OFFLINE_RESEARCH_ONLY=YES bunx tsx scripts/run-forex-news-study.ts /private/path/study.json`. The private JSON envelope must have exactly schemaVersion (1), config (NewsStudyConfig), events (NewsHistoricalEvent array), with exact nested fields as defined in the historical study contract. The CLI refuses symlinks, nonregular files, input above 32 MiB and malformed shapes; emits aggregate metrics and SHA-256 of input bytes, never raw rows or quotes. Store licensed input and reports privately, outside the public repository. Hashes identify bytes, not authenticity; the operator must independently verify evidence and data rights. Actual provider data and empirical calibration remain pending. No broker, network or publication path. Exact-head regression verification required.

## Offline coverage and spread diagnostics
Added separate helpers in `src/lib/forexNewsStudyDiagnostics.ts` for comparing a caller-supplied independently assembled event inventory to observed event IDs and exact release/schedule times, counting missing events per chronological partition, and evaluating held-out endpoint spreads and midpoint moves that exceed both observed bid/ask endpoints and the configured flat threshold. The inventory must be independently authenticated; completeness relative to this inventory is not proof of full historical coverage. Endpoint diagnostics are not executable returns or a fill simulation. No raw data is returned by these helpers. Synthetic regression fixtures only; not yet wired into the existing CLI report. Actual licensed inventory, data, model training, empirical scores and exact-head CI remain required. No publication or execution allowed.
