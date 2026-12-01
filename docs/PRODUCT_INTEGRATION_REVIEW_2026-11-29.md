# Signal Forge — Product and integration review (29 November 2026)

Status: DRAFT / NOT FOR PRODUCTION. Existing reconciliation branch is the base. No live trading, deployment, real orders, subscription activation, secret uploads or original AI Studio overwrite are authorized by this document.

## UX and plans
- Pricing preview: rounded floating card rail, accessible previous/next controls, touch scrolling, reduced-motion support, shared Forge dark/light palette. Existing categories and pricing-pending disclaimers remain intact. Monthly/yearly billing selector and actual price/credit/entitlement matrix remain pending commercial approval; no checkout or fictitious prices.
- Candidate entitlement matrix (not approved): entry plan limited qualified signals; higher plans more qualified signals, backtesting and research tools, subject to server-enforced quotas and verified features. Never claim returns or exclusive signal accuracy without evidence.
- Hero: replace only the laptop's existing emblem in public/signal-forge-sentinel.webp with the approved Forge brand mark; preserve original illustration, lighting, pose, composition. Obtain the reviewed replacement asset and verify visual diff; do not overlay a guessed logo.
- Sidebar: explicit Demo/Testnet and Live choices for the current two-state server. Keep Paper as a separate target, not a falsely operational button. Autonomous/Supervised is independent from execution environment.
- Every UI displays server-confirmed current mode and account. Switching down must not imply positions were closed. Existing security challenge remains; do not bypass OTP or change live flags.

## Account and execution integration
Target: PAPER (internal simulator, no exchange keys), DEMO (supported exchange sandbox with distinct keys), LIVE (production, locked). Exchange selection precedes account selection; only accounts authorized to the authenticated user and matching the environment may be selected. Never use a production endpoint or live credentials as sandbox fallback. Account selection is a server-authorized operation, not a local preference.
Maintain exchange/market capabilities separately: spot, futures, sandbox availability, supported order types, permission scopes. Existing candidate exchanges: Binance, Bybit, OKX, Kraken. Verify current official API documentation and availability per market/jurisdiction before implementing.
Store account identity and credentials in an authenticated server-side encrypted vault; no withdrawal permissions, credentials in browser, logs, public repo, or shared demo/live key. Require explicit account scope, risk checks, current challenge, independent release gate, emergency halt, idempotency and audit trail for any live authorization. Preserve existing hard locks. Reconcile open live orders on mode exit; never silently transfer positions or ledgers.

## Provider roadmap
Inventory the existing marketData, smartMarketDataRouter, trustedMarketSourceArbiter, wsDataEngine, liveFeedValidator, and exchange router before adding adapters. Potential sources (not procurement approvals, no verified connections):
- Direct exchange market-data WebSockets and REST snapshots for trades, candles, order books, and tickers; separate private authenticated streams for sandbox account events.
- Aggregated market metadata and cross-venue verification: evaluate CoinGecko and CoinMarketCap coverage, data licensing, attribution, quotas and available transports.
- Derivatives funding, open interest, liquidation and volume evidence: evaluate direct exchange sources and licensed aggregators; verify per-exchange semantics.
- On-chain/large transfer analytics and news/calendar feeds: evaluate only when required, licensed and validated; no execution authority.
- Inbound webhooks (e.g. alert platform) only when supported by sender: authenticated request, signed payload where available, timestamp/replay checks, schema validation, deduplication and rate limits; quarantine untrusted events. Webhooks are notifications, never an authorization bypass.
- Outbound alerts: opt-in delivery, redacted payloads, retry/backoff, deduplication, no secrets. Separate notifications from order execution.
Each adapter has explicit disabled/unconfigured/healthy/degraded/stale states; heartbeat, reconnect with jitter, snapshot resync, sequence-gap handling, normalized instrument and UTC timestamps, provenance, freshness thresholds, bounded queues, rate limits and circuit breakers. Do not fabricate unavailable data; if verification fails, block execution eligibility and label signals.
Implement adapters incrementally using mock fixtures and official sandbox endpoints. Paid provider contracts, keys, access limits and official API docs remain dependencies; do not claim paid feed connectivity until validated.

## Release gates
1. Verify existing branch head and review pending PRs.
2. Review design diff, responsive/keyboard/mobile/contrast and reduced-motion behavior; review logo replacement asset.
3. Complete three-mode account-scoped server routing and immutable ledger; integration tests prove cross-account and cross-mode denial, switch-down behavior, fail-closed behavior.
4. Provider adapters: contract fixtures, stale/sequence gap, reconnect, duplicate/replay, rate-limit and timeout tests, independently verify feeds.
5. Firebase/OTP: verify authenticated user mapping, verified sender domain, server-only Resend configuration, challenge expiration and delivery; never expose keys or bypass OTP.
6. Run Application/React, Python, Rust, security/secret scan, Docker and Firebase emulator checks on exact commit. Obtain review and explicit release approval before merge/staging sync. Keep production and LIVE disabled.

## Staging runtime checks (not release clearance)
- In isolated staging only, set FORGE_PUBLIC_SPOT_PROBE_ENABLED=true to permit the authenticated owner to use Exchange Control Center > Public spot feed diagnostics. Choose Bybit or OKX and a supported USDT pair. Success means one validated public ticker only, not private account access or continuous data availability. Disable again if unused.
- FORGE_RESEARCH_ALERT_ENABLED defaults false. Configure FORGE_RESEARCH_ALERT_SECRET only in server secrets, independent random 32-byte hex. The signed receipt route never authorizes execution. Its SQLite replay store requires a persistent single-instance volume; multiple instances need a shared authoritative claim store.
- Actual exchange credentials, per-account routing, verified OTP delivery and Gemini connectivity remain release blockers. Never enter secrets into this repository or public client code.

## Runtime acceptance checklist after product review
- Owner-only Step 3 demo verification calls are read-only. Binance Spot Testnet and OKX simulated-account responses require the expected account payload; authentication does not demonstrate order permissions, absence of withdrawal privileges, or per-user account enrollment. Do not enroll users from global environment credentials.
- For OKX use Demo Trading-created keys and simulated header; use the correct regional domain (https://www.okx.com/help/api-faq). Binance uses the Spot Testnet host, not its production API.
- Staging only: enable public stream and probe flags independently, test BTC/ETH/SOL for fresh observations and then disable unused feeds. Test signed alert replay rejection and expired entitlement denial.
- Check account isolation with two separate verified users, never global owner credentials. Per-account vault provisioning and order routing remain blocked until trusted enrollment and independent permission evidence exist.
- Test Resend delivery to the owner and Gemini through existing configuration UI without placing keys in Git or logs. Test on a separate AI Studio staging project only; do not import over the original or activate LIVE.
- Actual robot-laptop artwork replacement, human mobile/desktop visual review, all exact-head CI checks and reviewed merge approval remain required; no claim of final clearance from a green build alone.

## Global versus account-scoped controls
- Global AI provider vault reads, updates, replacement, revocation and connectivity tests; global risk changes; and global execution mode changes require both operator and owner authorization (including the explicitly configured automation operator token). Paid subscription roles alone do not authorize these shared settings.
- Control Center OTP sender information is masked; scoped account inventory/preflight and continuous stream diagnostics are non-cacheable.
- Account preflight remains separate and read-only. The legacy global execution state is not a user-scoped ledger and still requires a separate migration and runtime review before multi-user execution.

## Isolated scoped credential diagnostic
- Run `node --import tsx scripts/verify-scoped-binance-demo.ts` only in a separate staging runtime with `SF_ALLOW_SCOPED_DEMO_CHECK=YES` and `SF_STAGING_CONTEXT=ISOLATED`. Inject a dedicated user's HMAC Spot Testnet key pair through the runtime secret manager as `SF_SCOPED_TESTNET_KEY` and `SF_SCOPED_TESTNET_SECRET`. Never paste keys in command arguments, chat, Git, browser storage or logs.
- The fixed Testnet account GET returns redacted status only. No private credentials are stored, no balance/UID is returned, and no account is registered. A true or unknown withdrawal flag prevents acceptance; the account-level flag is not proof of key-specific permissions. Independently verify ownership and permissions before provisioning a per-user vault or enrollment. No order endpoint is called and LIVE remains locked.
- The CLI is not run by CI with credentials; fixtures exercise the request contract. Real provider acceptance must be recorded separately in isolated staging.

## Account-specific financial history foundation
- Extend the existing isolated financial settlement ledger with owner/venue/account-bound exact fixed-point totals and stable cursor pagination (maximum 100 records per read). Unknown and foreign accounts return the same denial. Paper and LIVE scopes are refused by this verified Testnet settlement store; tracked signals and simulations cannot be counted as exchange settlement evidence.
- The store still has no active HTTP writer or default provider verifier; no existing global position history is migrated, and no user-facing verified PnL is claimed. Connect only after independently verified sandbox settlement ingestion, authenticated account binding and review. Production and LIVE remain locked.

## Signal presentation follow-up
- Signals Hub now filters displayed setups by inferred analysis timeframe and last evaluation age, independently of the scanner and execution controls. Evaluation time is deliberately not called original signal issuance time; the dashboard's pinned records retain their generation timestamps.
- Local hand-drawn visual marks cover the ten default tracked assets (BTC, ETH, SOL, BNB, XRP, AVAX, LINK, ADA, DOGE, NEAR). These are recognizable approximations, not an official licensed logo asset pack. Unrecognized tokens retain text monograms rather than unrelated images. Visual review and verified logo licensing remain outstanding.

## Shared execution privacy boundary
- The legacy global execution snapshot and direct order/close/funding routes now require operator plus owner authorization. Snapshots are non-cacheable and explicitly labeled unverified, shared state rather than a personal financial ledger. The execution snapshot client uses authenticated requests, clears on identity change/denial/failure, and discards stale read responses. The dedicated ledger hides financial totals while authorization is unverified.
- This is an interim protection, not completed tenant migration. Other global desks, reports, mutation response handling and portfolio views require separate privacy review. No shared records are copied to a user-scoped account; independently verified settlement ingestion is still pending.

## Shared desk access boundary follow-up
- Owner authorization and non-cacheable reads now apply to shared autonomous, liquidation, arbitrage, copy trading, capital hub and generated performance-report endpoints. Mutations to those shared desks, step-2 execution approval and fail-safe recovery/challenge require owner clearance. Emergency engagement is intentionally unchanged. Public market data routes are unchanged.
- The app uses authenticated reads, discards read responses after identity changes, clears the affected snapshots on denial/error and resets them on account changes. These are interim owner-only restrictions, not personal-account execution or settlement integration. Other endpoints, in-flight mutation responses, server SSE and browser-derived summaries still require separate review. Container smoke checks anonymous denial and authorized non-cacheable reads. No production or LIVE changes.

## Shared portfolio privacy and consistency
- Portfolio state reads and all four shared mutations require operator and owner authorization. The read response is non-cacheable and identifies shared unverified simulation state, not a personal portfolio or verified settlement.
- The client starts with empty holdings and reserve, clears on identity changes or failed reads, discards responses from earlier identities, and reloads server state after mutations rather than applying optimistic financial changes. No private exchange connectivity or user-scoped portfolio migration is asserted.
- Container smoke verifies anonymous denial and owner read/provenance. Existing server simulation remains separate from verified settlement ingestion. Other shared endpoints, SSE health payloads and UI provenance still require review.

## Freqtrade owner and market-provenance boundary
- Shared dry-run state and mutations require owner authorization; non-cacheable snapshots and identity-bound client read/mutation handling prevent stale responses from previous identities. Core source viewer remains unchanged.
- The HTTP entry/close route refuses unverified venues and market mismatch; only matching Binance Spot or Futures feeds are accepted. Risk ticks key by venue, market, and pair, so legacy positions with unavailable matching feeds do not get fabricated updates. This can leave old unsupported positions awaiting a verified feed; no migration or synthetic settlement is attempted.
- The module remains shared staging state, not a personal account, and LIVE remains disabled. Runtime venue connections and human UI verification remain outstanding.

## Central API identity binding
- Browser apiFetch binds request dispatch, read-only 401 retries and response header delivery to the original Firebase User object. A changed identity or missing signed-in token fails closed; private requests no longer downgrade anonymously. All apiFetch requests are non-cacheable. Mutations are never automatically retried.
- Already-dispatched server mutations cannot be undone by logout, and identity changes during body parsing or application state updates still require consumer-level guards. Regression fixtures cover account switch during refresh, logout before response, same-user read retry, no mutation retry, and missing-token denial. No change to LIVE lock or settlement authorization.

## Telegram private audit routing
- Inbound bot transport authentication now requires the configured provider secret even for operator callers; the private audit sender must separately match the explicitly configured developer chat. Removed automatic destination discovery and inbound binding. Outbound generic alerts use configured public/developer destinations only.
- Owner-only webhook parser drill performs no delivery or binding. Real webhook responses return acknowledgement only, with bounded in-process duplicate suppression. Owner authorization protects audit configuration, registration, webhook diagnostics, private stream status and manual dispatch. Unauthorized chat content is not recorded in the private event log. Explicit developer chat must be a positive numeric Telegram user ID to accept private commands.
- This is not a persistent multi-instance replay store or a complete review of all notification status/mutation paths. Existing runtime Telegram setup and delivery have not been verified. Configure the developer destination explicitly in isolated staging; verify with a test bot before any release.


## Durable Telegram replay protection follow-up
- The authenticated, configured developer chat is checked before an atomic SQLite claim keyed by non-secret bot ID and update ID. Claims survive process restart on the same persistent volume and token rotation for that bot. Unauthorized requests and the owner parser drill do not claim or deliver. Storage failure returns 503 before dispatch; duplicates acknowledge without delivery.
- Provision and back up the durable .data volume in staging; do not delete or automatically prune replay claims. Monitor storage growth. Independent replicas or separate disks require a shared authoritative replay store before scale-out. Claims provide at-most-once dispatch, not guaranteed delivery: a crash after claiming but before delivery can lose the command. Never replay manually without owner review of delivery evidence.
- Fresh exact-head CI, authenticated staging webhook/restart and real bot connectivity remain required. No public test message, live order, production deployment or original AI Studio overwrite is authorized.

## Shared backend pipeline isolation
- Pipeline snapshot, entry-zone execution, pre-pump support and Telegram retry endpoints now require operator and owner authorization. Read responses are non-cacheable, shared unverified state, not personal financial settlement. Dashboard rejects missing provenance, clears denied reads, associates snapshots with current identity, and reloads rather than directly adopting mutation response snapshots. Public market-data endpoints remain unchanged.
- Isolated container smoke exercises anonymous and non-owner denial without executing an order; no user-scoped execution or settlement migration is claimed. Dedicated mutation feedback, notification endpoints, SSE and real per-account sandbox verification remain follow-up work. LIVE stays locked.

## Notification control boundary
- Owner authorization now protects shared notification health, delivery ledger, settings, retry, transport policy, bot verification, manual digest and configuration health routes. Existing configuration health RBAC remains required. Ledger reads reject invalid or out-of-range limits; read responses are non-cacheable.
- Public Telegram feed no longer exposes raw chat ID, full provider health or structured delivery errors and targets; existing public posts remain. Settings are remounted on verified user change, with an identity check on asynchronous health responses. Other legacy alert and digest paths, public post content review, standalone component response isolation, SSE and account-specific delivery remain outstanding.
- Container smoke checks owner/non-owner access and public feed shape; real notifications and provider credentials were not exercised. No LIVE or production changes.

## Shared alert and public heartbeat boundary
- Shared alert history and digest status, email enqueue and digest dispatch require operator plus owner authorization. Reads are non-cacheable. Alert/history views remount on identity change and discard late private reads; the digest state clears on identity change and failed authorization. Personal alert delivery is not implemented by these shared endpoints.
- Public monitor HTTP and SSE heartbeat use an explicit health projection with fixed recovery text, not raw diagnostic errors. Public Telegram feed excludes SUMMARY entries that can contain shared wallet values; private admin reporting remains separate. Public market tick streaming is unchanged.
- Added container authorization and redaction regression checks. Remaining work includes full public post content review, SSE runtime validation, mutation feedback review, individual account/notification routing and provider staging acceptance. No live or production action performed.

## SSE lifecycle follow-up
- Register response disconnect/error and request-abort cleanup before initial stream writes; do not allocate a heartbeat timer after an early close or backpressure shutdown.
- Isolated container smoke now opens and reconnects to the actual public SSE endpoint, validates event-stream and no-store headers, parses heartbeat JSON and checks its fields against the public HTTP health projection. Latest-head CI must verify the new checks. Real exchange feed, load and multi-replica staging acceptance remain outstanding.

## Scoped settlement read foundation
- Added an offline, server-only SQLite read adapter with readOnly and query_only flags. It requires a verified principal and explicit trusted mapping from a registered DEMO account to a TESTNET settlement account; both account ownership checks must agree. No registry-ID inference, simulated PnL, unbound account fallback, new ledger creation or LIVE access. Exact micro-USD totals and bounded keyset pages are read in a single database transaction.
- Regression fixtures cover independent tenant/venue/account records, revoked metadata, invalid credentials/scope, pagination and missing ledger. The adapter remains disconnected from HTTP, UI and actual exchange credentials; independently verified provider settlement ingestion and trusted account binding are prerequisites. A trusted mapping must uniquely identify the provider account within each venue. No new trading capability is enabled.

## Persistent settlement account mapping
- Added explicit immutable registry-to-ledger mapping, unique by venue and provider account reference. The binding requires an existing enabled account with matching owner and venue; ordinary inventory excludes the private mapping, and revocation denies subsequent reads without releasing the reference for reassignment. No HTTP enrollment or credential proof is added.
- Offline integration fixtures join the real registry and read-only ledger adapter, deny unbound accounts, and verify that revocation immediately denies subsequent reads. This is synthetic evidence only. Trusted provisioning must independently establish actual provider identity and permission before any runtime activation; no personal exchange execution or settlement ingestion has been enabled.

## Offline scoped settlement ingestion boundary
- Added a server-only integration adapter requiring an injected independent provider verifier and trusted registry lookup. It binds verified principal, DEMO selection, provider account reference and exact settlement ID; checks binding again after asynchronous verification; rejects foreign receipts, LIVE/PAPER, unverified evidence and non-USD units. Ledger retains its original fixed-point, idempotency and replay-conflict checks. No assumption that USDT equals USD.
- Synthetic integration tests cover denied scopes, revoked bindings during provider fetch, unit and evidence mismatch, malformed amounts, duplicate and conflicting receipts. There is no default provider transport or runtime HTTP writer. Actual authenticated provider account/permission verification, USD conversion policy for non-USD evidence, multi-process revocation coordination and independently reviewed staging ingestion remain release blockers. No order submission or LIVE change.

## Offline per-account credential vault foundation
- Added a separate Binance TESTNET read-only credential vault using AES-256-GCM, random per-record IV and owner/account-bound authenticated data. Requires an externally supplied 32-byte master key and trusted account lookup; no default key, global key fallback, HTTP access or exchange operation. Enrollment requires independent ownership and key-permission evidence, including read allowed, trading and withdrawals denied. Flags are not provider verification. HMAC fingerprints prevent duplicate key enrollment under a single master key.
- Synthetic fixtures cover unauthorized scopes, missing evidence, ciphertext tampering, wrong master key, duplicate enrollment and persistence. Runtime provider identity/permission proof, key rotation and revocation lifecycle, master key management and multi-process coordination remain outstanding. Do not provision or use real credentials until these gates are reviewed; no LIVE or production change.

## Scoped credential lifecycle
- Offline vault rotation now requires fresh read-only evidence and a different unused key; replaces ciphertext and retires the previous fingerprint in one transaction. Local revocation retires and deletes the credential row, even after account disablement, using trusted owner scope. Re-enrollment of retired keys is refused under the same master key. Regression tests cover conflicting keys, wrong owner, failed rotation, reopen and revocation.
- Local revocation is not provider-side revocation, secure erasure of backups, or cancellation of already issued requests. Master-key rotation/migration, independent provider permission evidence, process coordination and reviewed staging key lifecycle remain prerequisites. No runtime integration or real credentials used.

## Vault master-key identity gate
- Vault startup now authenticates a salted, domain-separated HMAC identity using a constant-time comparison before any credential mutation. A different master key is refused even with only retired fingerprints remaining. Empty stores bootstrap transactionally; populated legacy stores without identity require an independently reviewed migration and are not silently adopted. No actual master-key migration or key rotation is implemented by this change.
- Synthetic tests cover wrong-key denial, persistent retirement and legacy refusal without modifying legacy records. Master key custody, backup/recovery, multi-process coordination, independent provider evidence and runtime activation remain blocked pending review. No real secrets used.

## Scoped staging identity probe
- The isolated Binance TESTNET read-only CLI now requires SF_SCOPED_EXPECTED_PROVIDER_UID, independently established by the authorized staging operator. It compares the authenticated response UID exactly and rejects missing, mismatched or unsafe numeric representations; no provider UID, raw payload or credentials are output. Existing general authentication-only probe remains available internally but is not enrollment proof.
- Testnet account-level flags and identity matching still do not prove API-key-specific permission or ownership evidence. No credentials were supplied, no live provider calls were executed, and no enrollment or order execution was enabled. Real isolated staging acceptance, key-specific permission review, final clearance and original-project-preserving AI Studio sync remain blocked.
