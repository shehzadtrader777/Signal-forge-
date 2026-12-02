# SIGNAL FORGE 2.0 — Single master build register
Date: 2026-12-02
Status: CONSOLIDATED FOUNDATION ONLY — NOT AN IMPORT-READY BUILD.
Immutable reference: 60f3a62d583076ec5fd70f694dd395c2ce0f58ee; 515 tracked files, 135 test-named files by tree pattern. File inventory is complete for this reference (tree not truncated), NOT a completed per-file semantic/security audit or test execution.
This register consolidates the previous product plans, 2.0 master spec and quant design. Owner decision: separate clean app, fresh environment, database and users, no legacy sync/reset/migration. Existing branch is reference-bearing, not yet a new runnable V2. All earlier instructions to sync the original app are superseded. Do not download this branch as a finished 2.0 or configure legacy services. Never publish or unlock LIVE during testing.

## A. Three market phases (prior product roadmap)
1. Crypto — initial integrated V2 deliverable: spot/futures research, four AI modules, signals, Smart Money Concepts, charts, backtests, portfolio and paper/demo. Futures research does not authorize leverage or live orders. Market mode, account scope, data provenance and costs must be explicit.
2. Forex — initial integrated V2 deliverable, signals-only subject to publication clearance: macro/calendar, CPI, interest rates, session and technical research, pair/timeframe analysis. Massive/Twelve Data candidates, Trading Economics, FRED/ALFRED and official central banks. No broker connection, deposits/withdrawals, copy trading or automatic execution. Separate data/analysis adapters with reusable UI.
3. Options/expiry analysis — initial integrated V2 deliverable for independent educational research, historical replay, simulated outcomes, charts, history and validation. No real-money binary options, Quotex-specific actionable signals or execution integration. Public actionable publication is default-deny, gated by jurisdiction-specific legal, risk and data review. No representation of hypothetical results as actual trading performance.
Stocks/multi-asset quantitative benchmark research is an extension candidate, not a new live trading commitment.

## B. Three master implementation commands (consolidated from previous planning)
These are internal workstreams, not three manual prompts for the owner.
### C1 — Foundation, backend, quantitative intelligence and financial integrity
- Fresh isolated Firebase project and auth; deny-by-default rules, tenant isolation, verified owner bootstrap, session and account boundaries. Setup wizard with configured/missing/failed states, no legacy IDs, no raw secrets.
- One market data service: exchange/market/symbol/quote/timeframe/UTC timestamp/sequence; last, bid, ask, mark and execution price distinguished; chart/market/paper prices reconciled only for identical semantics. Stale/malformed/mismatched/future observations rejected; cached labeled; reconnect backoff, restored subscriptions, dedupe/order checks, REST snapshot reconciliation, rate limits, provider health, timeouts. No duplicate feeds.
- Versioned strategy registry: Autonomous Master, SMC, Pattern/Breakout, Pre-Pump; fractals and proposed Fibonacci reversal; Fable 5.2 distinct; scalp/intraday/swing; Forex macro/technical; optional offline quant benchmarks and adaptive shadow research. Quant contract and validation in appendix.
- Account-scoped persistent lifecycle ledger, wallets/profit vault as accounting views only until verified, balances and reconciliation, fees/spread/slippage, hedge/trailing/TP/SL history, immutable IDs and audit. PAPER/DEMO/LIVE separate; paper not auto-started, demo only sandbox scoped, LIVE locked with no live credential intake. No withdrawals.
- Public signal approval: previous five-stage plan: testnet allowlist and lifecycle/geometry checks; genuine cost-aware simulated paper observations; minimum 50 independently verifiable checks with hashes/deduplication and rejected evidence; server-side operator + RBAC approval and default-private global publication; append-only monitoring and auto-suspension on tampering, halt or risk breach. Preserve distinct historical 50-consecutive-win LIVE gate as a restriction only, never sufficient to authorize LIVE. Do not weaken existing risk thresholds; resolve conflicting legacy limits explicitly against stricter applicable risk policy before execution. Publication is display-only and cannot place an order.
- Durable authoritative halt and fail-closed risk gateway: restart/multi-instance reconciliation, idempotent requests, explicit safe recovery, separate feature toggles vs halt. Safe bounded retries, shadow clone caps, no automatic strategy promotion or exposure increase. Preserve old code as reference, not a proof of deployment.
### C2 — Premium UI, users, public trust and guided research
- One coherent app shell, one typography/chart/component system; public landing combines premium hero, approved logo/art, services, market overview, actual Trade ID verifier and smart chart, public approved signal feed, verified performance, pricing, trust, news, footer, FAQ. No fake data, no private leakage; preserve route compatibility with appropriate aliases.
- Personal workspace, multi-asset portfolio, separate four intelligence modules, unified signal center, Trading Desk modes/timeframe/timer, active/history filters, watchlist, alerts, reports, 30/60/90-day backtesting and data coverage, wallet/vault status, chart inspection, mobile layout, support and optional voice guide. Countdown is next evaluation only.
- One settings/owner command center: provider health, integration settings, subscriptions/entitlements, risk and security, account/recovery, maintenance; diagnostics collapsed, mandatory safety controls visible. Guide-only assistant cannot execute, move money, change permissions or unlock modes. Chart-image scanner must validate type/size/relevance and quotas; no invalid uploads consume AI credits.
- Dark/Light same geometry and premium typography; no default Neon Grid, Pulse or competing legacy theme. Use accessible focus, contrast, responsive widths, reduced motion; functional buttons or honest disabled states. Actual screenshots and role-based acceptance before delivery.
### C3 — Integrations, commercial readiness, security and resilience
- Gemini and optional approved AI providers through server vault; CoinGecko/CMC data with provenance; read-only public exchange adapters, sandbox keys isolated; signed/replay-resistant webhooks and verified data sources. Telegram, Discord, Make, email/OTP, opted-in notifications and daily/weekly/monthly reports via idempotent queues with retries, limits, audit and no credential exposure.
- FREE/PRO/PREMIUM_INSTITUTIONAL plans, quotas, trials/credits, refunds, safe billing and server entitlement enforcement only after approval; no invented pricing or active checkout in preview. Preserve risk disclosures for all users.
- Growth/revenue: official website subscriptions, YouTube, Telegram, blog, Facebook, Instagram, TikTok, X, LinkedIn, WhatsApp, email/RSS, podcast, API/B2B, education, affiliate and white-label candidates. Platform intelligence/news/writing/creative/performance/campaign/distribution/growth/compliance/revenue agents. Read-only approved fact API and event queue (version, timestamp, evidence, expiry, approval), signed events, dedupe, draft-only content, human approval for public financial claims, no trading/withdrawal/PII access. Cost caps, channel eligibility and rights review, real payout and cost reconciliation; no invented income/users/P&L or paid spending. Owner approval and platform terms before any posting/monetization.
- Security gates: ASVS baseline, threat modeling, negative auth and rules tests, independent review, secret scan across history and exported files, dependency/license/SBOM, prompt-injection defenses, no public private credentials, backups/restore drills, authorized security tests, no weakening branch protection. Resilience/performance: Core Web Vitals targets, real device tests, safe public cache, pagination, limited polling/AI use, request traces and fault isolation.
- Test exact final SHA: locked deps, TypeScript, build, unit/integration, Python/Rust if retained, Docker, Firebase emulator, role/tenant denial, browser visual both themes, macOS gate, negative risk/security, real historical holdout and forward paper research, no fabricated test results. Clean import smoke test with no secrets and no legacy config, then owner-configured sandbox demo. Publishing is separate explicit decision.

## C. Evidence and open gaps
Earlier public validation report (21 Nov) claimed Phase 1 tests 18/18 and build/typecheck; authenticated physical-device Firebase and external sandbox round-trip were unverified. Phase 2 price synchronization/WebSocket implementation command is recovered; one prior run was canceled. Do not mark Phase 2 completed based on that report. Exact original wording of the separate historic Phase 3 command was not recovered; C3 above is the consolidated current scope, not a fabricated verbatim record. All three MARKET phases and three master implementation workstreams remain distinct. Previous baseline CI 5/6, macOS runner cancellation; not a V2 test. Original Firebase/Studio config files still in inherited branch: remove/replace from deliverable after audit; never import as clean V2. Fibonacci 5.2 original rules unknown; proposed strategy research only. No dependency installation or market performance claim at this checkpoint.
Evidence sources: prior user-approved three-phase roadmap and three master commands; saved 21 Nov Phase 1/2 report, 1 Dec Growth & Revenue Roadmap; docs/FINAL_DEVELOPMENT_READINESS_AND_AI_STUDIO_SYNC_2026-11-27.md, SECURITY_AND_CLOUD_RELEASE_GATE.md, PRODUCT_INTEGRATION_REVIEW_2026-11-29.md, PREMIUM_EXPERIENCE_ROADMAP.md, FOREX_SIGNALS_ONLY_PHASE_2.md, TRADING_DESK_RESEARCH_HANDOFF_2026-12-01.md, SELF_HEALING_STRATEGY_CLONING_PRODUCTION_GATES_2026-11-27.md, MASTER_COMMAND_CONTROL_MAINTENANCE_AUDIT_2026-11-27.md, STAGING_ACCEPTANCE_2026-11-30.md, and the two V2 specs reproduced below.
## D. Definition of delivery (single import)
One standalone source root, pinned lockfile, fresh config only, .env.example placeholders, documented npm install/build/start and verified AI Studio import, optional worker adapters not mandatory for preview, safe fixture/no-config mode; new owner Firebase setup explicit and server bootstrap guarded. No legacy project ID, real email, secrets, backups, runtime databases or tokens in distributable ZIP. Run clean import/install/start without production keys, actual page navigation and security tests; configure secrets via platform UI only; new Firebase project and sandbox accounts supplied by owner afterward. Demo only after connectivity/rules/role checks. Artifact final release candidate SHA and ZIP plus tested setup instructions. No production deployment. Missing feature must be disclosed, not replaced by a fake button.
## E. Legacy environment-name inventory (names only, NOT approved V2 template)
- GEMINI_API_KEY
- GEMINI_MODEL_PRIMARY
- GEMINI_MODEL_REASONING
- RATE_LIMIT_RPM
- RATE_LIMIT_BURST
- VAULT_UNLOCK_HOURS
- APP_URL
- CRYPTOPANIC_API_KEY
- LUNARCRUSH_API_KEY
- RESEND_API_KEY
- OWNER_ALERT_EMAIL
- RECIPIENT_EMAIL
- BOT_TOKEN
- CHAT_ID
- DEVELOPER_CHAT_ID
- TELEGRAM_BOT_TOKEN
- TELEGRAM_CHAT_ID
- TELEGRAM_DEV_CHAT_ID
- TELEGRAM_CHANNEL_ID
- TELEGRAM_WEBHOOK_SECRET
- TELEGRAM_DAILY_AUDIT_UTC_HOUR
- MAKE_WEBHOOK_URL
- WEBHOOK_BOT_TOKEN
- ALLOW_UNVERIFIED_VAULT_GAIN_DEMO
- BINANCE_TESTNET_API_KEY
- BINANCE_TESTNET_SECRET
- BINANCE_LIVE_API_KEY
- BINANCE_LIVE_SECRET
- OPENAI_COMPAT_API_KEY
- ANTHROPIC_API_KEY
- DISCORD_WEBHOOK_URL
- EXCHANGE_ID
- EXCHANGE_API_KEY
- EXCHANGE_API_SECRET
- TELEGRAM_AUDIT_CHAT_ID
- ADMIN_EMAIL_ALLOWLIST
- BYBIT_API_KEY
- BYBIT_API_SECRET
- CLOUDFLARE_TURNSTILE_SECRET_KEY
- CMC_API_KEY
- COINGECKO_API_KEY
- COINGECKO_API_TIER
- CONTAINMENT_BINDING_SECRET
- DISCORD_BOT_TOKEN
- DISCORD_CHANNEL_ID
- KRAKEN_API_KEY
- KRAKEN_API_SECRET
- OKX_API_KEY
- OKX_API_SECRET
- OKX_DEMO_MODE
- OKX_PASSPHRASE
- OPERATOR_API_TOKEN
- PUBLIC_WHATSAPP_URL
- RESEND_FROM_EMAIL
- ROTATING_PROXY_POOL_URLS
- VITE_CLOUDFLARE_TURNSTILE_SITE_KEY
- VITE_PUBLIC_SUPPORT_EMAIL
- SESSION_SIGNING_KEY
- FORGE_PUBLIC_SPOT_PROBE_ENABLED
- FORGE_RESEARCH_ALERT_ENABLED
- FORGE_RESEARCH_ALERT_SECRET
- FORGE_SCOPED_ACCOUNT_PREFLIGHT_ENABLED
- FORGE_PUBLIC_SPOT_STREAM_ENABLED
Review and classify each variable (server secret / public config / policy / legacy-remove); remove live exchange keys, proxy-related/unsafe flags, duplicate aliases and old project references from V2 preview. No automatic reuse of values. Actual fresh V2 env contract not yet implemented.
## F. Previous V2 master specification (incorporated)
# Signal Forge 2.0 — Master development and acceptance specification
Date: 2026-12-02
Status: FOUNDATION / requirements, not a completed application or production approval.
Reference: fe9ac85870fba1b9d740d5fa03216d5eb95fad58 (PR #10). This branch preserves the reference implementation while a clean frontend and reviewed service boundaries are developed. Original Studio application and main are not changed. V2 is an independent fresh installation; no legacy database migration, deployment, live orders, secrets copying, or branch protection bypass.

## Product architecture and feature inventory
Create a cohesive app shell, shared tokens and reusable primitives instead of another styling overlay. Inventory each existing route, component, API, entitlement, configuration reference, test and ledger schema; classify KEEP / REBUILD / RESEARCH / RETIRE WITH APPROVAL. Map every retained feature to its destination, tests and owner acceptance. Use approved visual references only where useful; reconciliation with the old Studio workspace is no longer a prerequisite. Branch audit: 20 original branches, 10 PRs, 7 merged; PR #5 functionality consolidated in #10, #7 ancestry included; no need for indiscriminate merges. CI for reference: five workflows passed, macOS cross-architecture gate cancelled and mandatory for release.
Public: unified premium landing, original branding and Sentinel artwork, world map / restrained hero motion, services, four modules, pricing, FAQ, market chart, Trade ID lookup and verified smart chart, published setup feed, executed ledger, news, trust and contact/social. Preserve public/private boundaries, existing route aliases and owner public-preview behavior.
User: workspace, signals, four modules, Trading Desk (scalping/intraday/swing), portfolio, charts, history with TP/SL/trailing/hedge filters, watchlist, alerts, reports, backtesting, subscription/settings. Signal cards: asset identity, timeframe, timestamp/age, mode, entry, target/stop, validation status and inspect link; countdown is next evaluation, not a promised signal.
Admin: one command center, RBAC, entitlements, user management, service health, audit, provider configuration, maintenance and reporting. One canonical place for each control; diagnostics collapsed, risk and containment visible. Do not expose owner tools to ordinary users.
Initial V2 scope: forex signals-only (no broker connection) and independent expiry research with full educational/simulation functionality, subject to public-release legal/risk assessment; offline research; marketing and revenue engine with separate read-only aggregated data and approval gates. No real-money binary options or unlicensed offers. No marketing/trading credentials shared between agents.

## Design acceptance
Previously approved premium demo is a minimum reference; improve where evidence supports it. Lock the original logo, typography, grid, spacing, icons, surfaces, borders and chart geometry. Outfit headings / Plus Jakarta Sans body and tabular numbers as initial reference; confirm loaded fonts, readable fallback, no global monospace except code/logs and appropriate identifiers. Dark Forge graphite/metallic and restrained champagne; Light Forge white/platinum/warm grey; same geometry and component hierarchy. Use semantic color tokens for gains, losses, warning, active/disabled states and contrast. No gamer neon, default grid or pulse animations. Legacy visual variants must not override global theme. Build reusable button, input, card, table, empty/error/loading, chart frame and navigation primitives. Standardize axis labels, gridlines, tooltips, legends, timeframe controls, chart base and responsive layouts; preserve data and execution marker meaning. Ensure every button does its documented job or has an honest disabled state. Test mobile 360/390px, tablet and desktop 1440px; keyboard/focus, contrast, no clipping, stable loading, reduced motion. Capture visual baselines on public/user/admin pages both themes; owner review is mandatory. Do not present fabricated P&L, user counts or verification records.

## Security by design
Use OWASP ASVS 5.0 as a verification baseline, with explicit risk-based mapping (not a claim of certification). Threat model public pages, login, Firebase, owner operations, provider connections, trading, AI tools, webhooks and supply chain. Server-side authentication and authorization on each sensitive operation; default deny, per-record tenant ownership, least privilege, admin MFA/step-up for critical changes, session expiry/revocation, rate limiting and anti-replay. Firebase rules and emulator denial tests; do not trust UI roles or client-provided IDs. Validate inputs, encode output, protect against injection/XSS/CSRF where applicable, restrict outbound requests against SSRF and provider abuse; CSP, secure transport, cookies, CORS allowlists, safe uploads and bounded payloads. Encrypt secrets at rest/transport, server-only scoped credentials, rotate compromised keys, never include secrets in frontend, logs, ZIP or public Git. Disable withdrawal permissions. Use an independent new Firebase project and fresh authentication/database for V2; never reuse the legacy project, data, credentials or users. Development uses emulator/isolated fixtures, no production writes. AI input/news is untrusted, prompt injection defenses, schema validation, tool allowlists, no agent access to private data or execution authority; costs/time limits and human confirmation for sensitive actions. Signed webhooks, replay prevention, immutable audit evidence and idempotent processing. Separate PAPER/DEMO/LIVE, mode enforced on server, LIVE locked; circuit breakers, bounded exposure, stale-data refusal, no bypassing exchange controls, emergency halt and reconciliation. SBOM/dependency lock, secret/SAST/dependency scans, signed build provenance where supported, scoped CI permissions, protected branches, genuine independent review. Recovery: verified backups, restore drill, incident response, redacted telemetry; no critical/high exploitable findings unresolved at release. Security controls must have negative tests, not just UI labels. Final independent review and authorized penetration testing before production.

## Performance and resilience
Uploaded 90-second video principally covers performance/scalability; observed suggestions include loading states, duplicate API-call prevention, static delivery, N+1 query remediation, caching, external-call timeouts, independent parallel work, slow-request tracing, deferred third-party scripts, selective fields, avoiding unnecessary rerenders, load balancing and real-user monitoring. Convert to requirements, not claimed implementation. Lazy load route bundles and heavy charts; optimize assets/fonts; cache only safe public reads, user-scoped private caching with invalidation and no stale trade authorization; request deduplication, bounded concurrency/backoff and timeout; stable subscriptions/effects, memoize only where profiled; server pagination/indexes/field selection, avoid N+1 reads, isolate failures; background jobs where justified, observability with redaction, budget limits; load testing before scaling, no unnecessary paid infra. Target p75 mobile LCP <=2.5s, INP <=200ms, CLS <=0.1 (Core Web Vitals); track API p95, request volume, build size, device memory and cold/warm load against baseline. Metrics are targets, not measured results. Measure on representative low-end phone and throttled network. No optimistic display of financial settlement; label pending and reconcile authoritative server result. Use safe retries with idempotency.

## Trading intelligence and measurable performance
Reuse existing reviewed engines only after contract/security/test review. Module IDs: AUTONOMOUS_MASTER, SMC_1_5, PATTERN_SCANNER, PRE_PUMP_SUPPORT. Master: agreement/veto, calibrated confidence, source freshness, abstention, correlated signals and regime sensitivity. SMC: BOS/CHoCH, liquidity sweeps, order-block retests, sessions and fakeout rejection. Pattern: candle-close confirmation, volume, ATR and liquidity filters. Pre-pump: abnormal volume, illiquidity/manipulation risk, funding/slippage and order-book coverage. Trading Desk: scalping spread/latency/cost, intraday sessions, swing multi-timeframe risk. Forex: macro event research signals-only. Adaptive shadow learning offline; no auto-promotion, no live retraining or authorization. Separate synthetic, historical and actual paper/demo execution labels. Use provenance-verified PIT data, matched pairs/dates/capital/risk/fees/slippage/funding/spread; no look-ahead, survivorship bias or hindsight editing. Pre-register sample requirements, risk ceiling and benchmark per module before evaluation. Compare chronological train/validation/untouched holdout and walk-forward with regime coverage, sensitivity/ablation, stress testing, uncertainty and forward paper trials. Report net P&L, profit factor, expectancy, max drawdown, sample size, Sharpe where valid, costs, rejection rate and failure regimes; no cherry-picking, no guaranteed profitability or unverified ranking. A failing or insufficient-evidence module remains research-only. Promotion needs independent review, robust holdout results, risk limits and paper evidence. Immutable published signal vs recorded trade IDs, server-side permissions, canonical public verification, no private leakage; published setups not realized P&L. No increase in trading exposure or LIVE unlock.

## Growth and revenue
Future agents read approved release events, offers and aggregate metrics via scoped API; verify sources, generate original content, require approval for financial claims and offers, record posts and conversions. Use platform-specific publishing/monetization eligibility; no fake followers, accounts, P&L or testimonials. Track gross/net revenue, subscriptions, payouts, cost, churn internally and attribution. Keep marketing independent of execution and private account data.

## Stage gates and import-ready delivery
0 Foundation: branch, spec, inventory and reference screenshots/exports. 1 Design: approved component tokens, landing and workspace skeleton, route map, security threat model and API contract. 2 Frontend: all pages and real button behaviors with safe fixtures. 3 Engine adapters: reused services, read-only market data, verified public data and isolated paper simulation; then authorized demo tests separately. 4 Verification: full tests, security matrix, authenticated role tests, visual baselines, performance measurements, real research evidence; macOS mandatory gate still pending. 5 Delivery: one immutable source revision and ZIP with correct root, lockfile, setup README, env variable names only, no secrets; validate a clean import in isolated preview before owner uses it. Preview uses emulator or isolated fixtures. Owner subsequently provisions a separate Firebase project and new owner account for V2; no legacy users migration. Original Studio project and protected main stay untouched. Publishing requires a separate owner approval, final checks, recovery plan and independent review. Do not claim an import-ready app while only a foundation spec exists.

References: https://asvs.owasp.org/ ; https://web.dev/articles/vitals ; docs/MODULE_PERFORMANCE_AUDIT_2026-11-27.md ; docs/STRATEGY_INTELLIGENCE_AND_VERIFIED_SIGNALS.md ; docs/REGIME_ADAPTIVE_SHADOW_RESEARCH.md ; docs/ORIGINAL_APP_SYNC_HANDOFF_2026-12-01.md.

## Owner decision — independent installation (2026-12-02; supersedes earlier migration plans)
V2 is a new application, not a reset, patch, or sync of the original Studio application. Leave old project, database, identity, secrets and protected main untouched. Reuse only reviewed source modules from the consolidated GitHub reference. Do not include legacy Firebase project IDs, copied credentials, real email addresses, tokens, user records or API keys in distributable source. Audit inherited configuration before packaging; fail closed if a legacy project or production target is detected. Provide .env.example with names/placeholders only, documented required/optional variables and server/client exposure classification. Owner enters newly issued or independently scoped keys in the platform's secure secret settings, not chat or source; disable integrations with missing keys. New owner provisions a separate Firebase project, authentication, database, appropriate billing and access policies; initialization must be explicit, idempotent, default-deny, and emulator-tested. Never automatically create privileged admin roles from client claims or email alone. First-owner bootstrap requires a restricted server-side or console operation, MFA for sensitive administration, and audit evidence; no default passwords. Provide guided startup validation for environment, allowed origins, data provider connectivity, AI, email, database rules, authentication, ownership and paper/demo safety. Import -> install locked dependencies -> configure variables -> provision new database/auth -> initialize and validate -> preview -> paper/demo tests -> separate publishing review. No deployment or LIVE authorization at this stage. Demo exchange keys must be sandbox-scoped; withdrawal permissions disabled. Publish only after independent security, CI, actual performance and owner acceptance. No promise that importing alone provisions external services: owner configuration and external provider setup are prerequisites.

## G. Quantitative architecture (incorporated)
# Signal Forge 2.0 — Quantitative research architecture and external tools
Date: 2026-12-02
Status: architecture and evaluation requirements only; no external packages imported or execution authority granted.

## External candidate registry
- Freqtrade https://github.com/freqtrade/freqtrade — crypto historical benchmark, dry-run comparison, recursive/lookahead analysis. GPL v3 license (https://raw.githubusercontent.com/freqtrade/freqtrade/develop/LICENSE). Evaluate as independent offline tool; no copying or bundling until distribution obligations reviewed.
- Quant Trading candidate https://github.com/je-suis-tm/quant-trading — Apache-2.0; research momentum, opening-range breakout, mean reversion, pattern detection and statistical arbitrage. Confirm this is the intended repository. Treat examples as unvalidated hypotheses; retain attribution and applicable notices if approved.
- StockSharp https://github.com/StockSharp/StockSharp — market-data, multi-asset simulator and architecture reference. Current repository LICENSE is a custom proprietary notice, not a general-purpose open-source license: https://raw.githubusercontent.com/StockSharp/StockSharp/master/LICENSE . Do not copy, integrate, run or distribute without applicable EULA/permission review. No broker connectivity planned.
- TA-Lib Python https://github.com/TA-Lib/ta-lib-python — BSD-2-Clause wrapper; independently validate indicator calculations and warm-up behavior. Review native dependency, platform support and pinned version before installation.
No tool selection constitutes approval of an investment or evidence of returns.

## Shared research contracts
Keep the frontend importable and lightweight. Optional research workers operate offline on versioned datasets; never import arbitrary Python/C# scripts into web server or browser. Use normalized OHLCV and quote snapshots with UTC bar-close timestamps, availability times, instrument/venue, market type, fees, spread, slippage and provenance. Validate ordered bars, finite values, high/low consistency, missing intervals, corporate actions for equities, sessions for FX, and source-specific timestamps. No private credentials or production Firebase access. Reproducible dataset checksum, source version, strategy version, config, seed and result schema. Each candidate has explicit inputs, warm-up, time horizon, risk assumptions, reason codes, abstention and evidence status.
Canonical outputs: strategyId, version, datasetId, asOfUtc, confirmedAtUtc, symbol, timeframe, hypothesis, direction (BULLISH/BEARISH/NEUTRAL), reasons, riskInvalidation, evidenceStatus (RESEARCH/VALIDATION_REQUIRED/PAPER_CANDIDATE), sourceKind and promotion decision. No execution authority, no live authorization, no private user data. Normalize research results separately from verified trades and realized ledger.

## Fibonacci reversal research candidate
Exact user-defined Fibonacci 5.2 specification not yet recovered; do not invent a standard named 5.2 strategy or conflate with Fable 5.2. Existing fable_5_2/main_orchestrator.py and src/lib/fableOrchestratorEngine.ts describe eight-layer orchestration, validation, regime and risk. Existing src/lib/smcAgent.ts includes swing detection; audit its callers and confirmed-at semantics before reuse.
Propose a distinct research strategy, pending original formula/reference and acceptance: confirmed swing low/high anchors; retracement levels 0.236/0.382/0.5/0.618/0.786; impulse magnitude relative to historical ATR; distinguish impulse exhaustion, ordinary pullback, trend continuation and structural reversal. Symmetric bullish/bearish cases. Closed bars only; any k-right-bar fractal confirmation becomes usable only at close of the kth following bar, never at pivot timestamp. Anchor invalidation when new confirmed structure changes; no repainting historical decisions. Optional liquidity sweep, BOS/CHoCH, volume, volatility, momentum and higher-timeframe closed-bar confluence, regime-aware abstention. Treat levels as features, not automatic entries. Test incremental replay vs prefix-only evaluation, future-data perturbation, flat/invalid data, gaps, duplicated bars, bearish symmetry and time alignment. Compare Fibonacci alone, fractal alone, SMC alone and combined variants to quantify marginal benefit. Keep thresholds configurable and pre-register evaluation; no claims of optimal settings.

## Validation and module integration
Route candidate signals through shared risk/strategyPromotionGate and explicit evidence review, not directly to execution. Preserve Autonomous Master, SMC, Pattern/Breakout, Pre-Pump, trading style desks, offline adaptive research and Fable as separately versioned modules. Build one strategy registry and one data adapter contract; avoid redundant indicators, parallel independent execution systems and duplicative UI. External engines are optional benchmark tools behind schema-validated, isolated offline adapters. Cross-check indicator values against independent implementation. Compare matched historical data, cost assumptions, capital and exposures; holdout/walk-forward, purged temporal splits, multiple-testing controls, market regimes, fees/funding/spread/slippage, stress, uncertainty, sample size and paper forward validation. Never promote synthetic results as actual returns; no guaranteed profit. Quantitative scoring may abstain; no autonomous deployment or auto-mutation in production. Report net expectancy, net P&L, profit factor, drawdown, turnover, cost sensitivity, trade count and uncertainty. Require independent paper approval and security review; LIVE remains locked.

## Supply-chain and delivery gates
Before any dependency is admitted: exact pinned commit/release/hash, license and distribution review (including data rights), transitive SBOM, advisory/secret scan, source review, reproducible build, isolated network-denied resource-bounded execution, no unreviewed install hooks or dynamic downloads. No access to exchange credentials, production data, withdrawal permissions or AI tools capable of placing orders. Verify research worker outputs; reject malformed or stale results. Optional worker failures degrade to research unavailable, not fabricated metrics. Keep core importable without Python/C# external services; show clear availability and setup status. No new dependencies installed at this checkpoint; no change to main, original Studio app, Firebase, execution permissions or deployment.

## H. Full reference file inventory — preliminary review queues
Every path below existed at the immutable reference; grouping is path-based triage only, not verified code quality or feature readiness.

### Other source — classify during implementation (22)
- `.dockerignore`
- `.gitignore`
- `CONTRIBUTING.md`
- `README.md`
- `SECURITY.md`
- `eslint.config.mjs`
- `index.html`
- `policies/force-signal.policy.json`
- `security_spec.md`
- `src/assets/images/founder_amir_shehzad_1794687451706.jpg`
- `src/config/agenticCliRuntimeConfig.ts`
- `src/context/AppContext.tsx`
- `src/context/ForgeAppearance.tsx`
- `src/hooks/useRbacIdentity.ts`
- `src/main.tsx`
- `src/services/geminiDebateService.ts`
- `src/services/microserviceCoordinator.ts`
- `src/store/useCommandControlStore.ts`
- `src/store/useTradingArchitectureStore.ts`
- `src/store/useWorkspaceStore.ts`
- `src/types/index.ts`
- `tsconfig.json`

### Runtime, configuration and supply chain — fresh isolation review (30)
- `.env.example`
- `.github/workflows/ci.yml`
- `.github/workflows/dependency-advisory.yml`
- `.github/workflows/firestore-emulator.yml`
- `.github/workflows/hybrid-resilience.yml`
- `.github/workflows/redacted-security-history.yml`
- `.github/workflows/regime-shadow-research.yml`
- `Dockerfile`
- `bun.lock`
- `firebase-applet-config.json`
- `firebase-blueprint.json`
- `firestore.rules`
- `metadata.json`
- `package.json`
- `scripts/apply-session-policy.mjs`
- `scripts/browser-smoke.mjs`
- `scripts/firestore-emulator-isolation.mjs`
- `scripts/firestore-sdk-compatibility.mjs`
- `scripts/redacted_security_history_audit.py`
- `scripts/run-forex-news-study.ts`
- `scripts/run-trading-desk-holdout.ts`
- `scripts/smoke-browser.sh`
- `scripts/smoke-container.sh`
- `scripts/smoke-trading-locks.py`
- `scripts/staging-load-probe.mjs`
- `scripts/verify-scoped-binance-demo.ts`
- `scripts/verify-with-rust.sh`
- `server.ts`
- `src/services/firebaseAuthVerifier.ts`
- `vite.config.ts`

### Requirements and evidence — review (40)
- `docs/ABSTRACT_FORGE_BRAND_CHECKPOINT.md`
- `docs/AI_STUDIO_EXPORT_INVENTORY_2026-11-27.md`
- `docs/AI_STUDIO_ZIP_CONFLICT_RECONCILIATION_2026-11-27.md`
- `docs/BRAND_IDENTITY_AND_MIGRATION_GATES.md`
- `docs/DEFENSIVE_HONEYPOT_MONITORING_PLAN.md`
- `docs/DEMO_READINESS_CHECKPOINT_2026-11-29.md`
- `docs/EMERGENCY_HALT_PASSKEY_OTP_AI_STUDIO_HANDOFF_2026-11-27.md`
- `docs/FINAL_DEVELOPMENT_READINESS_AND_AI_STUDIO_SYNC_2026-11-27.md`
- `docs/FINAL_REVIEW_GATE_2026-11-28.md`
- `docs/FOREX_SIGNALS_ONLY_PHASE_2.md`
- `docs/FORGE_HALT_TRIGGER_MATRIX_AND_STAGING_GATES_2026-11-27.md`
- `docs/FORGE_THEME_LOCK_AND_AI_STUDIO_HANDOFF_2026-11-27.md`
- `docs/GITHUB_PROFILE_AND_CLOUD_REVIEW_DRAFT.md`
- `docs/GLOBAL_SCALABILITY_CRASH_RESILIENCE_AUDIT_2026-11-27.md`
- `docs/MASTER_COMMAND_CONTROL_MAINTENANCE_AUDIT_2026-11-27.md`
- `docs/MODULE_PERFORMANCE_AUDIT_2026-11-27.md`
- `docs/ORIGINAL_APP_SYNC_HANDOFF_2026-12-01.md`
- `docs/PREMIUM_EXPERIENCE_ROADMAP.md`
- `docs/PREMIUM_MARKET_DATA_WHALE_FLOW_STAGING_2026-11-27.md`
- `docs/PREPUMP_DATA_PROVENANCE_VOLUME_VERIFICATION_HANDOFF_2026-11-27.md`
- `docs/PRODUCT_INTEGRATION_REVIEW_2026-11-29.md`
- `docs/REGIME_ADAPTIVE_SHADOW_RESEARCH.md`
- `docs/SECURITY_AND_CLOUD_RELEASE_GATE.md`
- `docs/SECURITY_REVIEW_2026-11-27.md`
- `docs/SELF_HEALING_STRATEGY_CLONING_PRODUCTION_GATES_2026-11-27.md`
- `docs/SENTINEL_HERO_HANDOFF.md`
- `docs/SHORT_PUBLIC_ID_MIGRATION.md`
- `docs/SIGNAL_FORGE_V2_MASTER_SPEC.md`
- `docs/SIGNAL_FORGE_V2_QUANT_RESEARCH_ARCHITECTURE.md`
- `docs/SIGNAL_LIFECYCLE_INSPECT_CHART_TRADE_ID_STAGING_2026-11-27.md`
- `docs/SOURCE_EXPORT_PREFLIGHT_2026-11-27.md`
- `docs/SOURCE_SYNC_AND_DEPLOYMENT.md`
- `docs/STAGING_ACCEPTANCE_2026-11-30.md`
- `docs/STAGING_REFINEMENT_2026-11-29.md`
- `docs/STRATEGY_INTELLIGENCE_AND_VERIFIED_SIGNALS.md`
- `docs/STUDIO_PUBLIC_MODULE_INTEGRATION_GATE_2026-11-27.md`
- `docs/THEME_AWARE_BRAND_REFINEMENT.md`
- `docs/TRADING_DESK_RESEARCH_HANDOFF_2026-12-01.md`
- `docs/TRADING_MODES_AND_COMPARISON_SPEC.md`
- `docs/design-review-2026-11-29.html`

### Engine/service candidates — audit before reuse (175)
- `fable_5_2/backtest/__init__.py`
- `fable_5_2/backtest/validator.py`
- `fable_5_2/main_orchestrator.py`
- `fable_5_2/monitoring/__init__.py`
- `fable_5_2/monitoring/dashboard.py`
- `fable_5_2/risk/__init__.py`
- `fable_5_2/risk/risk_manager.py`
- `hybrid_core/python_control_plane/__init__.py`
- `hybrid_core/python_control_plane/agent_orchestrator.py`
- `hybrid_core/python_control_plane/ipc_bridge.py`
- `hybrid_core/python_control_plane/main.py`
- `hybrid_core/python_control_plane/mmap_backtester.py`
- `hybrid_core/python_control_plane/validation_and_risk.py`
- `hybrid_core/rust_engine/Cargo.lock`
- `hybrid_core/rust_engine/Cargo.toml`
- `hybrid_core/rust_engine/src/ipc_ring.rs`
- `hybrid_core/rust_engine/src/main.rs`
- `hybrid_core/rust_engine/src/mmap_feed.rs`
- `hybrid_core/rust_engine/src/order_book.rs`
- `kernels/foundation/cps/__init__.py`
- `kernels/foundation/cps/interface.py`
- `kernels/foundation/cps/source_registry.py`
- `signal_forge_core/__init__.py`
- `signal_forge_core/config.example.json`
- `signal_forge_core/engine/__init__.py`
- `signal_forge_core/engine/dry_run_engine.py`
- `signal_forge_core/exchange/__init__.py`
- `signal_forge_core/exchange/ccxt_router.py`
- `signal_forge_core/main.py`
- `signal_forge_core/rpc/__init__.py`
- `signal_forge_core/rpc/discord_notifier.py`
- `signal_forge_core/rpc/telegram_rpc.py`
- `src/lib/abstractPipeline.ts`
- `src/lib/agentSyncEngine.ts`
- `src/lib/agenticCliEngine.ts`
- `src/lib/agenticCliGatewayServer.ts`
- `src/lib/aiCommandHubEngine.ts`
- `src/lib/aiProviderVaultServer.ts`
- `src/lib/aiWelcomeAssistantModel.ts`
- `src/lib/apiClient.ts`
- `src/lib/arbitrageAndCopyTrading.ts`
- `src/lib/autonomousSafeguards.ts`
- `src/lib/backtest.ts`
- `src/lib/backtestUniverse.ts`
- `src/lib/bindingLayer.ts`
- `src/lib/businessControlsAndAbuse.ts`
- `src/lib/certifiedPrimarySource.ts`
- `src/lib/chartScannerDiagnostics.ts`
- `src/lib/chartScannerEngine.ts`
- `src/lib/coinGeckoClient.ts`
- `src/lib/commandControlHub.ts`
- `src/lib/controlMatrix.ts`
- `src/lib/coordinator.ts`
- `src/lib/dataIntegrityRuntime.ts`
- `src/lib/designSystem.ts`
- `src/lib/earlyVolumeEvidenceGate.ts`
- `src/lib/emailDigest.ts`
- `src/lib/emergencyHaltPresentation.ts`
- `src/lib/executionPipeline.ts`
- `src/lib/fableOrchestratorEngine.ts`
- `src/lib/fableOrchestratorServer.ts`
- `src/lib/fillModel.ts`
- `src/lib/financialSettlementLedgerServer.mjs`
- `src/lib/firebase.ts`
- `src/lib/firebaseAuthErrors.ts`
- `src/lib/firestorePayloads.ts`
- `src/lib/forexContextResearch.ts`
- `src/lib/forexNewsHistoricalStudy.ts`
- `src/lib/forexNewsImpactResearch.ts`
- `src/lib/forexNewsStudyDiagnostics.ts`
- `src/lib/forexNewsStudyEnvelope.ts`
- `src/lib/forexResearchBlueprint.ts`
- `src/lib/forexResearchContracts.ts`
- `src/lib/forexResearchOrchestrator.ts`
- `src/lib/forexTechnicalResearch.ts`
- `src/lib/forgeCapitalHub.ts`
- `src/lib/forgeResilienceSupervisor.ts`
- `src/lib/forgeSafetyRecoveryPolicy.ts`
- `src/lib/freqtradeCoreEngine.ts`
- `src/lib/freqtradeCoreServer.ts`
- `src/lib/globalSearchIndex.ts`
- `src/lib/historyExitClassification.ts`
- `src/lib/hybridArchitectureEngine.ts`
- `src/lib/hybridArchitectureServer.ts`
- `src/lib/invariantKernels.ts`
- `src/lib/liveFeedValidator.ts`
- `src/lib/marketData.ts`
- `src/lib/marketPriceModel.ts`
- `src/lib/marketRoadmap.ts`
- `src/lib/masterContainmentProtocol.ts`
- `src/lib/masterCoordinator.ts`
- `src/lib/microserviceArchitecture.ts`
- `src/lib/modularBacktestEngine.ts`
- `src/lib/modularProfitTaking.ts`
- `src/lib/monitorAgent.ts`
- `src/lib/multiAgentDebateEngine.ts`
- `src/lib/multiAgentTradingArchitecture.ts`
- `src/lib/notificationDeliveryConfig.ts`
- `src/lib/notificationLedgerServer.ts`
- `src/lib/operatorSessionAuth.ts`
- `src/lib/orderBookDepth.ts`
- `src/lib/otpChallenge.ts`
- `src/lib/patternScanner.ts`
- `src/lib/pgV4Gate.ts`
- `src/lib/pinnedSignals.ts`
- `src/lib/pitFeed.ts`
- `src/lib/platformArchitecture.ts`
- `src/lib/portfolioManager.ts`
- `src/lib/priceSyncArbiter.ts`
- `src/lib/profitVaultEngine.ts`
- `src/lib/publicSignalValidationEngine.ts`
- `src/lib/publicSignalValidationServer.ts`
- `src/lib/publicSmartChartModel.ts`
- `src/lib/publicSpotFeedProbeServer.ts`
- `src/lib/publicSpotResearchStreamServer.ts`
- `src/lib/publicSpotStreamView.ts`
- `src/lib/publicSpotTickerAdapters.ts`
- `src/lib/rbac.ts`
- `src/lib/realVolumeCandles.ts`
- `src/lib/regimeAdaptiveResearch.ts`
- `src/lib/researchAlertReplayStore.ts`
- `src/lib/riskCalculator.ts`
- `src/lib/riskEngine.ts`
- `src/lib/runtimeGuard.ts`
- `src/lib/safeMaintenanceProtocol.ts`
- `src/lib/scalpResearch.ts`
- `src/lib/scopedAccountPreview.ts`
- `src/lib/scopedBinanceDemoVerifierServer.ts`
- `src/lib/scopedDemoAccountRegistryServer.ts`
- `src/lib/scopedDemoCredentialVaultServer.mjs`
- `src/lib/scopedExchangeAccount.ts`
- `src/lib/scopedSettlementIngestServer.mjs`
- `src/lib/scopedSettlementReadServer.mjs`
- `src/lib/screenshotAnalyzerArchitecture.ts`
- `src/lib/sentinelAgent.ts`
- `src/lib/serverConfigRegistry.ts`
- `src/lib/serverSecurityPolicy.mjs`
- `src/lib/signalHistory.ts`
- `src/lib/signalManualShare.ts`
- `src/lib/signalModeComparison.ts`
- `src/lib/signalProcessor.ts`
- `src/lib/signalTierPolicy.ts`
- `src/lib/signalTimeMetadata.ts`
- `src/lib/signals.ts`
- `src/lib/signedResearchAlertServer.ts`
- `src/lib/smartMarketDataRouter.ts`
- `src/lib/smcAgent.ts`
- `src/lib/socialChartSnapshot.ts`
- `src/lib/spotCmcValidator.ts`
- `src/lib/step2MarketDataTrust.ts`
- `src/lib/step2StrategyFramework.ts`
- `src/lib/step2UnifiedSignalHub.ts`
- `src/lib/step2WorkerScaling.ts`
- `src/lib/step3ReadinessAudit.ts`
- `src/lib/strategyPromotionGate.ts`
- `src/lib/subscriptionGatekeeper.ts`
- `src/lib/swipeDismiss.ts`
- `src/lib/systemControls.ts`
- `src/lib/systemicLayers.ts`
- `src/lib/technicalStructureEngine.ts`
- `src/lib/telegramNotificationGovernor.ts`
- `src/lib/telegramStreams.ts`
- `src/lib/telegramWebhookReplayStore.ts`
- `src/lib/telemetrySync.ts`
- `src/lib/tokenBucketLimiter.ts`
- `src/lib/tradeAuditIdentity.ts`
- `src/lib/tradeLifecycleLedger.ts`
- `src/lib/tradingDeskApprovalHistory.ts`
- `src/lib/tradingDeskHoldout.ts`
- `src/lib/tradingModes.ts`
- `src/lib/trustedMarketSourceArbiter.ts`
- `src/lib/voiceCommandAgent.ts`
- `src/lib/voiceCommandDiagnostics.ts`
- `src/lib/walkForwardOrchestrator.ts`
- `src/lib/wsDataEngine.ts`

### Tests — reuse and extend (139)
- `firestore.rules.test.ts`
- `hybrid_core/python_control_plane/test_bounded_clone_planning.py`
- `hybrid_core/python_control_plane/test_ipc_bridge_safety.py`
- `hybrid_core/python_control_plane/test_mmap_allocation_safety.py`
- `src/lib/agenticCliEngine.test.ts`
- `src/lib/aiCommandHubEngine.test.ts`
- `src/lib/aiProviderVaultServer.test.ts`
- `src/lib/aiWelcomeAssistantModel.test.ts`
- `src/lib/arbitrageAndCopyTrading.test.ts`
- `src/lib/architectureConstraints.test.ts`
- `src/lib/autonomousSafeguards.test.ts`
- `src/lib/backtest.test.ts`
- `src/lib/backtestUniverse.test.ts`
- `src/lib/bindingLayer.test.ts`
- `src/lib/businessControlsAndAbuse.test.ts`
- `src/lib/chartScannerDiagnostics.test.ts`
- `src/lib/chartScannerEngine.test.ts`
- `src/lib/commandControlHub.test.ts`
- `src/lib/coordinator.test.ts`
- `src/lib/dataIntegrityAmendment.test.ts`
- `src/lib/earlyVolumeEvidenceGate.test.ts`
- `src/lib/emailDigest.test.ts`
- `src/lib/emergencyHaltPresentation.test.ts`
- `src/lib/executionPipeline.test.ts`
- `src/lib/fableOrchestratorEngine.test.ts`
- `src/lib/fillModel.test.ts`
- `src/lib/financialSettlementLedgerServer.test.mjs`
- `src/lib/firebaseAuthErrors.test.ts`
- `src/lib/firestorePayloads.test.ts`
- `src/lib/forexContextResearch.test.ts`
- `src/lib/forexNewsHistoricalStudy.test.ts`
- `src/lib/forexNewsImpactResearch.test.ts`
- `src/lib/forexResearchBlueprint.test.ts`
- `src/lib/forexResearchContracts.test.ts`
- `src/lib/forexResearchOrchestrator.test.ts`
- `src/lib/forexTechnicalResearch.test.ts`
- `src/lib/forgeCapitalHub.test.ts`
- `src/lib/forgeResilienceSupervisor.test.ts`
- `src/lib/forgeSafetyRecoveryPolicy.test.ts`
- `src/lib/freqtradeCoreEngine.test.ts`
- `src/lib/freqtradeMarketProvenanceReview.test.ts`
- `src/lib/globalOwnerSettings.test.ts`
- `src/lib/globalSearchIndex.test.ts`
- `src/lib/historyExitClassification.test.ts`
- `src/lib/hybridArchitectureEngine.test.ts`
- `src/lib/invariantKernels.test.ts`
- `src/lib/liveFeedValidator.test.ts`
- `src/lib/marketRoadmap.test.ts`
- `src/lib/masterContainmentProtocol.test.ts`
- `src/lib/masterCoordinator.test.ts`
- `src/lib/microservicesAndGatekeeper.test.ts`
- `src/lib/monitorAgent.test.ts`
- `src/lib/multiAgentArchitectureAudit.test.ts`
- `src/lib/multiAgentTradingArchitecture.test.ts`
- `src/lib/orderBookDepth.test.ts`
- `src/lib/otpChallenge.test.ts`
- `src/lib/patternScanner.test.ts`
- `src/lib/pgV4Gate.test.ts`
- `src/lib/phase2PriceSyncWs.test.ts`
- `src/lib/phase3ApiClientSecurity.test.ts`
- `src/lib/phase3FableSecurity.test.ts`
- `src/lib/phase3FirebaseClaims.test.ts`
- `src/lib/phase3OperatorIdentity.test.ts`
- `src/lib/pinnedSignals.test.ts`
- `src/lib/pitFeed.test.ts`
- `src/lib/platformArchitecture.test.ts`
- `src/lib/portfolioManager.test.ts`
- `src/lib/productIntegrationSecurity.test.ts`
- `src/lib/productReviewSafety.test.ts`
- `src/lib/profitVaultEngine.test.ts`
- `src/lib/publicSignalValidation.test.ts`
- `src/lib/publicSmartChartModel.test.ts`
- `src/lib/publicSpotFeedProbeServer.test.ts`
- `src/lib/publicSpotResearchStreamServer.test.ts`
- `src/lib/publicSpotStreamView.test.ts`
- `src/lib/publicSpotTickerAdapters.test.ts`
- `src/lib/quantArchitectureSuite.test.ts`
- `src/lib/rbacSecurity.test.ts`
- `src/lib/reactEffectStability.test.ts`
- `src/lib/realVolumeCandles.test.ts`
- `src/lib/regimeAdaptiveResearch.test.ts`
- `src/lib/researchAlertReplayStore.test.ts`
- `src/lib/riskCalculator.test.ts`
- `src/lib/riskEngine.test.ts`
- `src/lib/runtimeGuard.test.ts`
- `src/lib/safeMaintenanceProtocol.test.ts`
- `src/lib/scalpResearch.test.ts`
- `src/lib/scopedAccountPreview.test.ts`
- `src/lib/scopedBinanceDemoVerifierServer.test.ts`
- `src/lib/scopedDemoAccountRegistryServer.test.ts`
- `src/lib/scopedDemoCredentialVaultServer.test.mjs`
- `src/lib/scopedExchangeAccount.test.ts`
- `src/lib/scopedSettlementIngestServer.test.mjs`
- `src/lib/scopedSettlementReadServer.test.mjs`
- `src/lib/screenshotAnalyzerArchitecture.test.ts`
- `src/lib/securityHardening.test.ts`
- `src/lib/sentinelAgent.test.ts`
- `src/lib/serverConfigRegistry.test.ts`
- `src/lib/serverSecurityPolicy.test.mjs`
- `src/lib/signalHistory.test.ts`
- `src/lib/signalManualShare.test.ts`
- `src/lib/signalModeComparison.test.ts`
- `src/lib/signalPresentationReview.test.ts`
- `src/lib/signalProcessor.test.ts`
- `src/lib/signalTierPolicy.test.ts`
- `src/lib/signalTimeMetadata.test.ts`
- `src/lib/signals.test.ts`
- `src/lib/smartMarketDataRouter.test.ts`
- `src/lib/smcAgent.test.ts`
- `src/lib/socialChartSnapshot.test.ts`
- `src/lib/spotCmcValidator.test.ts`
- `src/lib/step1SecurityHardening.test.ts`
- `src/lib/step2MarketAndPerf.test.ts`
- `src/lib/step2MarketDataTrust.test.ts`
- `src/lib/step2StrategyFramework.test.ts`
- `src/lib/step2UnifiedSignalHub.test.ts`
- `src/lib/step2WorkerScaling.test.ts`
- `src/lib/step3NotificationRepair.test.ts`
- `src/lib/step3ReadinessAudit.test.ts`
- `src/lib/strategyPromotionGate.test.ts`
- `src/lib/studioReactReconciliation.test.ts`
- `src/lib/systemControls.test.ts`
- `src/lib/systemicLayers.test.ts`
- `src/lib/technicalStructureEngine.test.ts`
- `src/lib/telegramNotificationGovernor.test.ts`
- `src/lib/telegramStreams.test.ts`
- `src/lib/telegramWebhookReplayStore.test.ts`
- `src/lib/telemetrySync.test.ts`
- `src/lib/tokenBucketAndDebate.test.ts`
- `src/lib/tradeAuditIdentity.test.ts`
- `src/lib/tradeLifecycleLedger.test.ts`
- `src/lib/tradingDeskApprovalHistory.test.ts`
- `src/lib/tradingDeskHoldout.test.ts`
- `src/lib/tradingDeskHoldoutRunner.test.ts`
- `src/lib/tradingModes.test.ts`
- `src/lib/trustedMarketSourceArbiter.test.ts`
- `src/lib/voiceCommandAgent.test.ts`
- `src/lib/voiceCommandDiagnostics.test.ts`
- `src/lib/wsDataEngine.test.ts`

### Brand/static assets — verify ownership and suitability (3)
- `public/Neon Signal Forge Trading Robot.png`
- `public/signal-forge-mark.svg`
- `public/signal-forge-sentinel.webp`

### UI — rebuild, preserve behavior (106)
- `src/App.tsx`
- `src/components/AdminBusinessControlCenter.tsx`
- `src/components/AgentLoopTelemetryPanel.tsx`
- `src/components/AgentSyncAndRenderAuditPanel.tsx`
- `src/components/AgenticCliOrchestratorPanel.tsx`
- `src/components/AiChartScannerModal.tsx`
- `src/components/AiProviderCredentialsPanel.tsx`
- `src/components/AiWelcomeAssistant.tsx`
- `src/components/AutoReportsSection.tsx`
- `src/components/AutonomousOperationsHub.tsx`
- `src/components/CandleChart.tsx`
- `src/components/CommandControlSettingsHub.tsx`
- `src/components/CommandHubNotificationSettings.tsx`
- `src/components/CoordinatorHub.tsx`
- `src/components/DeskApprovalHistory.tsx`
- `src/components/EntryZoneAndExecutionPanel.tsx`
- `src/components/ErrorBoundary.tsx`
- `src/components/ExchangeControlCenter.tsx`
- `src/components/FableOrchestratorPanel.tsx`
- `src/components/FloatingTelegramChannel.tsx`
- `src/components/FloatingWidgetDock.tsx`
- `src/components/FooterSocialAndContact.tsx`
- `src/components/ForgeBrandMark.tsx`
- `src/components/ForgeCapitalHub.tsx`
- `src/components/ForgeHaltServerStatus.tsx`
- `src/components/FreqtradeUnifiedTerminal.tsx`
- `src/components/GlobalAppLiveBar.tsx`
- `src/components/GlobalSearchModal.tsx`
- `src/components/GuideOnlyAssistant.tsx`
- `src/components/HybridArchitectureConsole.tsx`
- `src/components/LivePriceStrip.tsx`
- `src/components/LiveSwitchSecurityModal.tsx`
- `src/components/LiveTestnetLedger.tsx`
- `src/components/MaintenanceBannerAndGate.tsx`
- `src/components/MaintenanceManagementPanel.tsx`
- `src/components/MarketExpansionRoadmap.tsx`
- `src/components/MarketIntelligence.tsx`
- `src/components/MasterContainmentProtocolPanel.tsx`
- `src/components/ModularBacktestMatrixPanel.tsx`
- `src/components/ModularProfitTakingPanel.tsx`
- `src/components/MultiAgentCommandOrchestratorPanel.tsx`
- `src/components/MultiAgentDebateAndSelfHealingPanel.tsx`
- `src/components/MultiScreenWorkspaceBar.tsx`
- `src/components/Navbar.tsx`
- `src/components/NewsIntelligencePreview.tsx`
- `src/components/NotificationCenter.tsx`
- `src/components/OrderBookDepthPanel.tsx`
- `src/components/OwnerConfigHealthPanel.tsx`
- `src/components/PatternScannerPanel.tsx`
- `src/components/PremiumWorkspaceOverview.tsx`
- `src/components/ProfitVaultAndDailyPnlPanel.tsx`
- `src/components/PublicLiveMarketOverview.tsx`
- `src/components/PublicSignalValidationGatePanel.tsx`
- `src/components/PublicSpotStreamPanel.tsx`
- `src/components/PublicTradeIdVerification.tsx`
- `src/components/PublicTradeSmartChart.tsx`
- `src/components/RiskCalculatorModal.tsx`
- `src/components/ScopedAccountPreflightPanel.tsx`
- `src/components/ScreenshotAnalyzerBlueprintCard.tsx`
- `src/components/SentimentMeter.tsx`
- `src/components/SentinelAgentPanel.tsx`
- `src/components/SentinelHero.tsx`
- `src/components/SideMenuDrawer.tsx`
- `src/components/SignalCandleChart.tsx`
- `src/components/SignalCard.tsx`
- `src/components/SignalChartQuickView.tsx`
- `src/components/SignalDetailModal.tsx`
- `src/components/SignalInspectChart.tsx`
- `src/components/SignalTimeMetadata.tsx`
- `src/components/SmcVolumeProfilePanel.tsx`
- `src/components/Step2IntelligenceHubPanel.tsx`
- `src/components/Step2StrategyBacktestComparator.tsx`
- `src/components/SystemControlsBar.tsx`
- `src/components/TelegramDualStreamMonitor.tsx`
- `src/components/TopGainersPanel.tsx`
- `src/components/TradingModeComparison.tsx`
- `src/components/TradingStyleDesk.tsx`
- `src/components/TrustConsolePanel.tsx`
- `src/components/portfolio/AssetAllocationCharts.tsx`
- `src/components/portfolio/AutoRebalanceControls.tsx`
- `src/components/portfolio/MultiAssetExposureMeter.tsx`
- `src/components/portfolio/PortfolioManagementHub.tsx`
- `src/components/portfolio/VolatilityRiskGauges.tsx`
- `src/components/ui/ForgeDesignSystem.tsx`
- `src/index.css`
- `src/pages/About.tsx`
- `src/pages/Alerts.tsx`
- `src/pages/Auth.tsx`
- `src/pages/AutoReports.tsx`
- `src/pages/Backtesting.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/PlansPreview.tsx`
- `src/pages/Portfolio.tsx`
- `src/pages/PremiumLanding.tsx`
- `src/pages/PublicHome.tsx`
- `src/pages/Settings.tsx`
- `src/pages/SignalHistory.tsx`
- `src/pages/Signals.tsx`
- `src/pages/TrustConsole.tsx`
- `src/pages/Watchlist.tsx`
- `src/styles/forgeBacktesting.css`
- `src/styles/forgeGlobal.css`
- `src/styles/marketRoadmap.css`
- `src/styles/neoPremium.css`
- `src/styles/neoWorkspace.css`
- `src/styles/newsIntelligencePreview.css`

## I. Owner scope decision — all three markets in the first integrated V2 build (2026-12-02)
This section supersedes every older future-placeholder or inactive-blueprint statement. Crypto, Forex and independent expiry research must all have real implemented routes, charts, data contracts, historical evaluation, history, status and safe no-configuration states in the initial importable app. No placeholder-only Phase 2/3. Development scope is distinct from permission to publish actionable trading signals. All modes initially private/research; public educational content only after normal review, and actionable signal feeds only after specific licensing/jurisdiction, data-rights, evidence, security and owner approval. External execution is not part of either Forex or expiry module. LIVE orders remain locked throughout V2 demo. No broker login, deposits, referral links or affiliate promotion for unauthorized venues.

### Phase 2: Forex intelligence (implementation, not placeholder)
Reuse and review src/lib/forexResearchContracts.ts, forexTechnicalResearch.ts, forexContextResearch.ts, forexNewsImpactResearch.ts, forexResearchOrchestrator.ts and existing tests. Dashboard: symbol/session/timeframe filters, licensed FX chart, timestamp and freshness, market status, economic events and surprise/revision evidence, technical/macro reasoning, historical outcomes, risk disclosures and neutral/abstain state. Source adapters: authorized bid/ask and OHLC provider; point-in-time economic releases from authorized calendar and official sources. No scraped broker prices or fabricated liquidity. Distinguish indicative vs executable quote; do not imply our feed matches a user's external fill. Preserve causal closed-bar and higher-timeframe confirmation, spread, slippage, gaps, holidays and DST. Store immutable versioned analytical records, provenance, publication state, expiry/invalidation and separate simulated evaluation; never infer external user execution or P&L. Evaluate six existing research families on matched chronological windows with costs, regime/session stratification and holdout. Initial release must demonstrate end-to-end private research workflow and paper evaluation on validated fixtures, with authorized provider tests after owner config; public signal publishing separately gated.

### Phase 3: independent expiry research and educational simulator (implementation, not placeholder)
Build shared chart and separate expiry research workspace, instrument/source selection, historical horizon selector, closed-bar analysis, replay and clearly labeled simulated observations/outcomes, methodology, uncertainty and loss reporting. Data adapter only for authorized independently sourced market timestamps and prices; no Quotex-specific OTC scraping, unofficial session/API access, signals targeted at that platform, links or execution instructions. Keep regulated-market quotes separate from OTC/vendor-specific prices; cannot claim settlement equivalence. Store research ID, source/market/instrument, availability and observation UTC timestamps, horizon/expiry, strategy version, observed outcome or unavailable reason, source checksum and simulated status. Evaluate direction classifiers on held-out historical data, with neutral/abstain, calibrated probabilities, sample sizes, no future leakage, all outcomes including losses and ties, and transparent data limitations. If reliable matching reference price is absent at expiry, outcome unavailable, not fabricated. No stake placement or betting workflow, no broker auth, payouts, real-money orders or user trading guidance. Use safe deterministic fixtures to exercise complete workflow, then licensed independent historical feeds when configured. Conventional options research can remain a separately labeled analytical extension; not equivalent to binary contracts. No profitability claim based on simulation.

### Compliance gate and sources
SECP 9 Apr 2025 explicitly identified Quotex as unauthorized in Pakistan and advised against accounts/funds/personal data: https://www.secp.gov.pk/media-center/press-releases/secp-cautions-public-against-illegal-offshore-trading-and-investment-platforms/ . SBP EPD Circular Letter 08/2022 addresses unauthorized offshore FX, margin and CFD transactions/remittances: https://www.sbp.org.pk/circulars/epd-circular-letter-no-08-of-2022 . Verify current jurisdiction and licensing before offering actionable signals, including externally manually executed signals. Educational research is not assumed exempt from all rules. Server-side default-deny publication, approved jurisdictions/products/venues and signed review evidence; missing, expired, unknown or adverse approval blocks publication, including APIs, notifications and marketing. No client-only toggle, geolocation guess or disclaimer substitutes for approval. Never promote unauthorized trading. Recheck prior to release.

### Unified delivery criteria
One market registry, common UI primitives, one evidence/publication boundary, separate market-specific data adapters, replay and immutable records. Test missing keys, stale/unlicensed data, cross-market symbol collision, lookahead, expiry gaps, unauthenticated access, cross-account leakage, jurisdiction restriction and false-performance claims. Initial app must have all three private research workflows implemented and smoke-tested, not merely navigation placeholders. No promise of public activation until clearance; no new production integrations required for no-key demo. These are implementation requirements, not proof that code has been built or tested.


## J. Institutional intelligence, controlled feedback learning and CI reliability (2026-12-02)
Status: mandatory V2 acceptance requirements; no claim of implementation, institutional certification, demonstrated alpha, or guaranteed popularity. Apply to all three research markets, with the existing publication and legal constraints unchanged. Evidence priority over number of features. No production orders, broker connections for Forex/expiry, or automatic promotion. Preserve independent fresh installation.

### J1. CI and macOS engineering gate
Actual workflow change ed292e517ad698f9fe2f0e260c3c4086249ae206 enables rebuild/** push/PR triggers and manual dispatch, read-only contents permission, no in-progress cancellation by subsequent V2 pushes, independent matrix jobs, fail-fast false, native platform/architecture assertion and bounded job runtime. Keep native darwin/arm64 on macos-15 and Linux/x64; actual FillModel/vector digest tests mandatory on both, plus five-phase verification. This reduces avoidable cancellations and lets native runners queue independently; cannot guarantee GitHub capacity. An executing job timeout does not fix queue acquisition. Record exact SHA, run/job IDs, runner image, architecture, lockfile, test counts, logs and digest. Classify CANCELLED/NO_RUNNER separately from TEST_FAILURE; neither passes release. Retry only confirmed acquisition failures, on same SHA, bounded (maximum two retries per incident), after checking GitHub status and quota; no endless retries or write-token automation installed. If persistent, request owner approval for a suitable authorized isolated native Mac runner or paid runner and inspect security/billing; no substitution of Linux or emulated ARM for native macOS. No untrusted PR on persistent self-hosted runners. Keep all security/hardening jobs blocking; add V2 triggers for the other required workflows during implementation, verify their exact SHA execution and compare independently produced deterministic digests rather than treating platform labels as proof. Pin compatible toolchain/dependencies and action revisions after review, validate YAML, use minimum permissions, no credentials in CI, no continue-on-error or fabricated pass. Existing legacy macOS cancellation remains unresolved. No modification of protected main/PR10.

### J2. Feedback-loop intelligence — one common lifecycle
Use existing regimeAdaptiveResearch.ts, strategyPromotionGate.ts and Fable orchestration as reviewed starting points, not as a proven deployed self-training model. First establish immutable decision journal: market, instrument, timeframe, input feature snapshot/hash, data availability time, model/strategy version, regime, score/probability and uncertainty, decision and veto reason, benchmark, outcome maturity timestamp, costs and provenance. Include rejected/no-trade opportunities, failures, losses and wins. Record paper/actual historical labels separately; never train on user likes, simulated priors, future bars, unclosed outcomes or private account data. Independently validate provenance; reject missing/mismatched labels, duplicates, time leakage or overlapping leakage windows.
Monitor data/feature drift, calibration (Brier score/reliability and coverage where probabilities exist), actual net expectancy, net return, drawdown, turnover, execution cost, error rates and abstention by module, regime, market and timeframe. Compare with preregistered baseline, minimum samples and uncertainty intervals. Persistent degradation or stale model -> research withheld / safe frozen baseline where approved; never override risk halt. Do not react to a single losing trade or increase size to recover losses.
Automated offline hypothesis/training: fixed budgets/cadence, point-in-time datasets, time-aware purged train/validation split and embargo where needed, untouched holdout, versioned feature schema and reproducible run manifest; bounded model complexity, multiple-comparison controls, matched costs, realistic fills and stress regimes. One bounded parameter change or preregistered model candidate at a time; treat FreqAI rolling training as an optional isolated benchmark after license/security approval. No unbounded agent self-modification, arbitrary generated code execution or editing of security policy.
Champion/challenger: frozen active model, isolated candidate, paired identical data and exposures, offline replay then forward shadow/paper-only. Candidate must beat a predeclared risk-adjusted benchmark net of costs without unacceptable drawdown or calibration deterioration, survive sensitivity/regime/stress and independent review; include inconclusive/negative results. Owner approval via authenticated audited server workflow before any paper promotion; no automatic deployment, no LIVE approval, no alteration of risk limits or permissions. Model registry stores versions, artifact hashes, data lineage, metrics, review/rollback decision, expiry, training environment and license. Candidate cannot read held-out labels during optimization. Rollback on degradation or security incident; circuit-breaker remains independent. Do not install MLflow unless useful; its registry model is a design reference.
Acceptance: replay prefix invariance, future-data perturbation, label maturity, stale/drift handling, sample insufficiency, duplicate and synthetic rejection, loss inclusion, no auto-promotion, unauthorized approval denial, deterministic manifests, cost controls, rollback and security halt precedence. Verify real historical evidence and forward paper trials before any performance claim.

### J3. Institutional-quality data and decision support priorities
P0 required initial build: point-in-time market data/provenance, unified symbol/venue identifiers and UTC, provider quality/coverage/freshness scores, gap/out-of-order detection and reconciliation; separate last/bid/ask/mark. Unified risk dashboard with portfolio exposures, correlated positions and concentration, volatility/liquidity, drawdown, loss budget, stress scenarios, execution-mode/account scope. Trade decision explanations with evidence/timeframe, model version, invalidation and veto; no invented confidence. Independent benchmark, fee/spread/slippage/funding sensitivity, audit and reproducible backtest/paper results. Keep UI clear, market-specific modules, one chart system and no fake metrics.
P1 implement common contracts and validated research views with honest unavailable states until licensed feeds configured: L2 order-book snapshots + sequence-aware updates, bid/ask depth and imbalance, actual trade tape/aggressor-side provenance, spread, microstructure noise and liquidity regime; VWAP/volume profile/relative volume; derivatives funding, open interest, basis and liquidation observations when available; cross-venue price dislocation adjusted for fees and latency; correlation/relative strength, session and volatility regime, macro/calendar surprises using release-time vintages. Distinguish actual observed trade flow vs proxies; no claim of consolidated FX order book or private institutional orders. Transaction cost analysis (arrival/reference price, realized spread, simulated fill slippage, venue/timeframe grouping) for paper/demo only; separate financial settlement from research.
Whale analytics: verified on-chain transaction hash, chain, block time, token/units, source and label confidence; aggregate flows and large transfers, not named persons or guessed ownership. Distinguish wallet transfers, internal exchange movements and actual executed market volume. Provider labels/cluster estimates may be revised; point-in-time snapshots and known limitations; no inference of intent, fake inflow or buy/sell alert based on a transfer alone. Use licensed data/attribution and rights checks. Glassnode documentation is a candidate reference, not a subscription or data integration.
P2 research extensions behind capability flags, not dependencies of the first import: factor exposures, portfolio scenario simulation, options Greeks/implied volatility only for relevant instrument and assumptions, alternative data with provenance, institutional execution benchmark research, experiment registry and exportable reports. No direct external execution in Forex/expiry, no real-money binary offering, no paid provider contract or infra spend without approval. Avoid HFT claims: AI Studio/web infrastructure is not colocation. No spoofing, wash trading, insider information or market manipulation.
Trust/growth priority: public Trade ID evidence, transparent methodology/model change log and measured paper performance, onboarding/education, accessible responsive design, status page, help, feedback/support, honest pricing, rights-cleared content. Popularity, user growth and profit are outcomes to measure, never guarantees. Prioritize initial reliability and usefulness over adding dashboards. Release criteria remain independent security, legal/data licensing review, real validated outcomes, native CI, owner acceptance and clean isolated import.
Sources reviewed: GitHub hosted runner reference https://docs.github.com/en/actions/reference/runners/github-hosted-runners ; runner-acquisition report https://github.com/actions/runner-images/issues/15291 ; rerun documentation https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs ; MLflow registry https://mlflow.org/docs/latest/registry/ ; NIST AI RMF https://www.nist.gov/itl/ai-risk-management-framework ; Freqtrade lookahead https://docs.freqtrade.io/en/2026.3/lookahead-analysis/ and FreqAI parameters https://docs.freqtrade.io/en/stable/freqai-parameter-table/ ; BIS FX Global Code https://www.bis.org/committees/mc/fx-global-code and execution algorithms https://www.bis.org/publications/fx-execution-algorithms-and-market-functioning ; Glassnode exchange-data transparency https://docs.glassnode.com/further-information/exchange-data-transparency-notice and point-in-time metrics https://docs.glassnode.com/data/point-in-time-metrics . These are engineering/design references, not a claim of regulatory compliance.


## K. Premium interaction design and unified ticker-to-chart navigation (2026-12-02)
Owner requirement: preserve all security, control, maintenance and trading safety behaviors, but rebuild all visible layouts, buttons, signal cards and visual states; do not transplant legacy blue/white/terminal styling. This is a proposed V2 design lock subject to owner visual acceptance; no legacy UI patch authorized.
- Dark Forge base #151719, surface #222426, text #F6F1E9, accent #D2A66A. Light Forge base #F6F4F0, surface #FCFAF6, text #26282A, accent #83592E. Validate contrast for every semantic state, not only palette swatches. Outfit headings, Plus Jakarta Sans body, tabular numerals; monospace only for genuinely technical data. Shared spacing (4/8/12/16/24/32), card radius 16px, button radius 12px, touch targets at least 44px, low-glare borders and subtle shadows. Primary accent-filled CTA, outlined secondary action, tertiary quiet icon/text, semantic danger with clear label and appropriate server-side confirmation. Disabled state includes reason; pending/loading, success and failure truthful; no decorative clickable elements, accidental orders, or ambiguous toggle state. No default blue/cyan, neon or pulse effects. Respect reduced motion and keyboard focus.
- Signal card hierarchy: coin mark + symbol, venue and market type; strategy/timeframe, age/issued time and evidence/source freshness; directional analytical bias only if allowed, otherwise research/neutral/withheld; reference/entry zone, stop/invalidation and targets where applicable; risk/reward after costs only if calculable, source/time, actual calibrated probability only if independently supported; tiny contextual chart from same dataset, not decorative fabricated market data. Show PAPER/DEMO/RESEARCH and lifecycle label distinctly. For expiry module use independent historical research view, no actionable betting card; for Forex respect publication gate and no broker execution. Use View chart primary, Inspect evidence secondary and optional copy/save under entitlement; no direct live execution action. Separate actual recorded outcomes from proposed signal returns; no green/red solely for confidence, use text and accessible meaning. 2-3 columns desktop, single column mobile, no horizontal overflow. Keep expanded audit details in disclosure, not primary card.
- Hero design recommendation: retain approved metallic Sentinel identity as an elegant upper-body or 3/4 figure with restrained chart glass panel and original small logo, not oversized full-height gaming character. Desktop two-column text/CTA and visual, mobile compact cropped composition; show actual market chart separately and label concept art clearly. Full-standing figure only as secondary illustration if owner approves comparison; do not invent profit visuals or change approved asset by default. Optimize asset sizes/responsive image, no heavy animation, support reduced motion. Keep all market chart, public verification, services and trust sections in unified landing.
- Source audit: LivePriceStrip.tsx currently sets selectedSymbol only, no navigation; it contains hardcoded legacy blue styling and duplicated marquee track. Signals.tsx chart action selects symbol then navigates to '/', which is ambiguous for guests vs signed-in users. PublicLiveMarketOverview.tsx maintains independent BTCUSDT local symbol state; Dashboard.tsx consumes shared selectedSymbol and contains deterministic fallback candles. These are reference findings; no runtime changes at this checkpoint.
- V2 canonical chart selection state = market + venue + instrument + resolution + price basis. Create dedicated accessible chart destination, e.g. /charts?market=crypto&venue=binance&symbol=BTCUSDT&tf=15m, validated against registry, with stable deep link, back/forward restoration and public/private route gating. Every ticker click (desktop/mobile/keyboard) navigates directly to selected asset chart in same app, updates shared canonical selection and focuses chart heading; clicking from chart switches symbol without unnecessary remount. Signal card opens same chart with authorized record overlay. Separate optional external TradingView link, no execution or private data in URL. Marquee pause is distinct from activation: explicit pause/play, focus/hover and reduced-motion behavior, no click swallowed by animation, duplicate copies not exposed to accessibility or keyboard navigation. Prefer horizontal scroll/static ticker on mobile. Keep ongoing prices and visual update throttling independent.
- Existing lightweight-charts library is preferred for custom same-source charts; Advanced Charts only after license/access review, implement resolveSymbol/getBars/subscribeBars/unsubscribeBars and proper symbol-resolution subscription lifecycle. TradingView hosted widgets use own data coverage, may be delayed; cannot claim equality with direct exchange source or extract widget data. See https://www.tradingview.com/widget-docs/faq/data/ and https://www.tradingview.com/charting-library-docs/latest/connecting_data/datafeed-api/datafeed-subscriptions/ and https://www.tradingview.com/widget-docs/tutorials/build-page/dynamic-symbols/ . Use one licensed real-time source per normalized instrument/price basis (direct exchange stream for crypto; authorized FX data and independently sourced expiry research), REST snapshot reconciliation, UTC quote/candle timestamps, sequence/freshness and stale/delayed/cache/unavailable labels. Different exchanges, bid/ask/last/mark, closed candle vs current quote and FX indicative prices need not match. No synthetic data in live mode; fixture data explicitly labeled in isolated demo. No secrets in browser feed. Chart public licensing and privacy gates remain. Acceptance: ticker BTC/ETH/other symbols from each public/private route opens exact instrument and venue, chart and ticker compare same source/basis/timestamp, back/forward, keyboard/mobile, stale/disconnect/reconnect, no duplicate subscriptions, no future candles, no fabricated prices, theme switching, no route or authorization regression. All tests and actual provider evidence required before claiming implemented or real-time. 


## L. Trading Desk — dynamic high-liquidity Top 20 universe (2026-12-02)
Owner requests broaden Scalping, Intraday and Swing from five available coins to approximately twenty high-volume coins so more eligible opportunities can be evaluated. Audit: legacy TradingStyleDesk.tsx has a five-symbol static list, three initial selected symbols, max three selected; server.ts /api/research/scalp-watch enforces the same five-symbol allowlist plus 12 requests/60 seconds and owner auth. Existing endpoint is explicitly private research and never publishes or executes; its closed-bar status is not a qualified signal. Do not merely expand UI or relax authorization/rate limits.
Initial code checkpoint: src/lib/v2DeskUniverse.mjs and src/lib/v2DeskUniverse.test.mjs (commits dc17722e3330a4f370c5817af429af9b2338dc47, 38ab0cbb7db9d44ea8a010ba8000ad4877e2b389). Pure research-only selector accepts normalized same-venue spot/USDT snapshots and explicit threshold policy; ranks at most twenty by comparable rolling quote volume, filters inactive/restricted, leveraged and stablecoin-base assets, missing coverage, stale/future/unobserved data, low depth/volume, invalid/wide spreads, duplicates and wrong venue/market/quote. No synthetic padding; fewer than twenty eligible is valid. Source labels are not independent provenance verification. Seven synthetic fixture assertions were executed successfully in an isolated JavaScript evaluation of the same function; Node test suite, provider integration and CI not yet verified. No UI/server wiring or live data connection at this checkpoint.
Implementation: server-owned instrument registry from licensed venue exchange metadata plus bulk rolling 24h quote-volume snapshots, book bid/ask and comparable quote-depth definition with separate freshness validation for each underlying observation. Validate active status, quote currency, supported intervals and cross-source candles (if required by strategy); no user-supplied arbitrary symbols, client-only eligibility or unbounded fan-out. Independently verify normalized snapshots/provenance before calling selector; configure thresholds by style and pre-register research validation, not arbitrary production defaults. Build immutable timestamped universe snapshot and refresh on bounded cadence (proposed 5–15 minutes; profile provider quota and volatility), retain historical point-in-time membership to avoid survivorship bias; avoid lookahead, rank churn and silently switching assets for open paper positions. Separate market/venue/quote universes, optional watchlist subset without exceeding capped universe; no ranking by price gain alone. Base universe max twenty, optional style-specific ranking using spread/depth/volatility/candle coverage; not a requirement to always find twenty.
Scanning: shared server scheduler and closed-bar cache for Scalping 1m/3m/5m, Intraday 15m/1h, Swing 4h/1d. Reuse OHLCV data, deduplicate by instrument/venue/interval/close, bounded concurrency, rate-budget accounting across providers and users, backoff, abort/timeout, data-age checks, queue visibility, no repeated per-client calls for each coin. Preserve owner permission and existing endpoint limits until validated replacement; no rate limit bypass. Scan and signal evaluation separate. Private research state distinguishes data unavailable, no setup, forming, confirmed pattern, qualified research candidate and independently approved publication; no forced signal, stale fallback, artificial confidence or risk relaxation. Show scanned/eligible count, universe timestamp, mode, next evaluation timer, active candidates, rejection reasons, search and filter, unified chart links and history. Each research decision includes source and strategy version; published signal validation remains separate and default deny. Test twenty-pair coverage, fewer eligible, ties, duplicate/untrusted snapshots, stale/source divergence, scheduler load/timeout, no data fabrication, owner authorization, history and cross-mode isolation. Broader opportunity coverage does not establish improved profitability; compare equal-risk cost-adjusted historical and forward paper results against five-pair baseline.
