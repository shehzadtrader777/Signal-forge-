# Trading Desk — owner-controlled historical study and staging acceptance (1 December 2026)

Release HOLD. The verified application staging snapshot is `staging/trading-desk-holdout-review-2026-12-01` at `fc0cd63b36747c8b365eca4dee839f611f2d2eb1`. The offline input runner is a separate research change, not part of that snapshot. CI: 596 application and Docker tests, 18 browser checks, all five workflows green for the pinned staging commit, not this new runner.

## Offline research input
Use an isolated Linux checkout of the research branch with Node 22 and locked Bun dependencies. Keep input files outside the repository. Obtain authorized Binance and Bybit historical spot candles with independently preserved actual receipt timestamps; never substitute a guessed time or claim a historical download was received at its original candle close. Historical snapshots without receipt evidence are unverified; synthetic inputs must be explicitly labeled. No API credentials are required by this runner.

JSON root: schemaVersion=1, plan, samples. Plan fields: symbol (BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT or XRPUSDT), interval (1m, 3m, 5m, 15m, 1h, 4h or 1d), holdoutStartMs, holdoutEndMs, minSamples, frictionBps, provenance (SYNTHETIC_FIXTURE or UNVERIFIED_HISTORICAL). Pre-register the interval, cost sensitivity and period. Use distinct studies per pair and interval. Each sample contains closeAtMs, observedAtMs, binanceWindow, bybitWindow, outcomeObservedAtMs, binanceOutcomeWindow, bybitOutcomeWindow. Each venue window uses original exchange kline arrays. The expected complete series has (end-start)/interval-1 samples with the next-candle outcome strictly within the declared period. Both observation times must be within ten seconds of their respective closes. No missing intervals, overlapping closed-candle revisions or future data.

```sh
SF_OFFLINE_RESEARCH_ONLY=YES bunx tsx scripts/run-trading-desk-holdout.ts /private/path/watch-study.json
```

Run only on a supported host. The runner limits inputs to 32 MiB and returns aggregate directional agreement, opposite outcomes, friction-band and venue-disagreement counts plus input SHA-256. Not a fill simulator, PnL, calibrated probability or independently verified evidence. Do not commit archives or output containing proprietary data. The runner itself still requires independent execution tests and CI; no actual historical study input has been supplied.

## AI Studio acceptance
Preserve original app/export. Import only the pinned verified staging branch into a separate project using an available branch-specific import or approved clean export/import mechanism. Do not sync original app, deploy, unlock LIVE, or modify main. Verify source parity, desktop/mobile hero inlay placement, sign-in and access denial, selected watch pairs, all seven interval choices, countdown and start/stop behavior, hidden tab pause, stale results, publication withholding, logout and identity change, with isolated authorized staging accounts. No real financial records. Record unsupported runtime layers or provider connectivity rather than bypassing protections.

## Release decision
Independent security review and private credential triage remain outstanding, as do actual historical data provenance, empirical strategy calibration and independently verified active signal validity. Keep publication/execution gates closed. No main merge or production release.
