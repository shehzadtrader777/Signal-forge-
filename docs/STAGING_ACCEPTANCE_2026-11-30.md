# Signal Forge — staging acceptance handoff, 30 November 2026

**Release HOLD.** This runbook records the exact verified source and operator acceptance requirements; it is not a claim of actual staging import, provider verification or independent approval.

## Immutable verification references
- Candidate: `1849b274f570148475f45f37cb37bf52c511a80d`; draft PR #7 remains unmerged.
- Staging source ref: `staging/market-expansion-review-2026-11-30`, verified identical to that candidate.
- Older fallback ref: `staging/ai-studio-candidate-2026-11-30` at `f96ead393d0cb8b0aa6806ac800b7cd0c65cea97`. Preserve both.
- Exact candidate CI: 5/5 workflows, main application suite 585/585, Docker Chromium 16 checks, Python/Rust and isolated Firebase emulator passed. No evidence of actual Firebase cloud authentication, external market feeds, genuine historical performance, real settlement or independent release sign-off.
- Application: https://github.com/shehzadtrader777/Signal-forge-/actions/runs/46363768574
- Hybrid: https://github.com/shehzadtrader777/Signal-forge-/actions/runs/46363768566
- Emulator: https://github.com/shehzadtrader777/Signal-forge-/actions/runs/46363768648
- Advisory: https://github.com/shehzadtrader777/Signal-forge-/actions/runs/46363768558
- History audit: https://github.com/shehzadtrader777/Signal-forge-/actions/runs/46363768533

## 1. Owner-controlled isolated source acceptance
Preserve a fresh owner-held export of the original Studio app. Do not push/pull the original app or change the default branch as a shortcut. Use a fresh checkout on an isolated Linux development host; never copy private data, existing environment files, backup archives, production credentials or Studio metadata into this public repo.

```sh
git clone --branch staging/market-expansion-review-2026-11-30 --single-branch https://github.com/shehzadtrader777/Signal-forge-.git signal-forge-staging-review
cd signal-forge-staging-review
test "$(git rev-parse HEAD)" = "1849b274f570148475f45f37cb37bf52c511a80d" || exit 1
bun install --frozen-lockfile
bun run lint
bun run test
bun run build
cargo test --locked --manifest-path hybrid_core/rust_engine/Cargo.toml --all-targets
python -m unittest discover -s hybrid_core/python_control_plane -p 'test_*.py' -v
docker build --pull --tag signal-forge:staging .
sh scripts/smoke-container.sh signal-forge:staging
sh scripts/smoke-browser.sh signal-forge:staging
```

Requires Node 22, Bun, Python 3.11, Rust/Cargo, Docker and registry access. These commands reproduce source checks, not cloud deployment; use no production environment variables or keys. The Firebase emulator workflow has its own pinned SDK compatibility test; reproduce that workflow locally or inspect its exact-commit CI. Stop on failures.

## 2. AI Studio preview
Only use a new isolated app/project with owner-approved access, preserving the original. Import the reviewed branch if that workflow is supported by the account; otherwise use an approved clean export/import process. Compare imported source against the pinned Git tree and record all Studio-generated differences; do not allow silent overwrites. No production deploy, paid provider activation, LIVE unlock or default-branch change. GitHub CI cannot prove Studio runtime support for the Node/Python/Rust/SQLite architecture. If the Studio environment cannot run a required layer, record incompatibility rather than bypass it.

Verify both public routes, pricing, login, brand and existing feature parity; dark/light themes on the premium view, mobile widths, roadmap, News Lab scenario controls, accessible keyboard navigation. Confirm that Forex/Options remain unreleased and that the scenario lab never implies an actual prediction. Review authenticated account isolation using separately authorized staging identities; no real financial data.

## 3. Independent security and financial acceptance
Verify deployed Firebase project identity, IAM, rules, App Check and revocation. Perform private historical credential triage and rotate real exposed credentials. Verify branch protection and independent exact-SHA review. Do not expose credentials in chat, source, CI outputs or screenshots.

Crypto demo verification only: the existing `scripts/verify-scoped-binance-demo.ts` requires explicit isolated staging opt-in and owner-secured injection of `SF_SCOPED_TESTNET_KEY`, `SF_SCOPED_TESTNET_SECRET`, and independently obtained `SF_SCOPED_EXPECTED_PROVIDER_UID`. Use `SF_ALLOW_SCOPED_DEMO_CHECK=YES SF_STAGING_CONTEXT=ISOLATED bunx tsx scripts/verify-scoped-binance-demo.ts` only after securely providing the scoped variables through the authorized staging secret manager. The verifier is read-only; a successful response alone is not proof of key-specific permissions or account ownership. No enrollment, settlement promotion or execution permitted. Independently test tenant binding, no withdrawals/trading permissions, replay, exact unit conversions, recovery and settlement evidence. Forex must never use this verifier or any broker credentials.

## 4. Forex data acceptance and calibration
Obtain commercial data/derived-signal rights before connecting providers. Preserve point-in-time consensus snapshots, official first-release observations and release/receipt UTC times, historical bid/ask samples and their actual receipt times, licensed provenance, feature model-fit cutoff and event identity. Reject guessed timestamps, hindsight-derived inputs, duplicates, synthetic observations represented as real, and missing-window interpolation. The event-study input schema is in `src/lib/forexNewsHistoricalStudy.ts`; historical data remains unverified until independently authenticated.

Pre-register market/pair, horizon, time split, sample limits, flat threshold and evaluation plan. Train, calibrate, then evaluate untouched chronological holdout; compare to baseline using Brier score and reliability bins, add coverage, spread sensitivity and confidence intervals. A fixture test pass is not AI accuracy. No actual historical input or trained nowcast has been supplied. Keep signal publication disabled until reviewed data, calibration and legal/entitlement gates pass.

## 5. Release decision
Record exact imported SHA, environment identity, acceptance evidence and independent reviewer outcome. Keep draft and both staging refs; no production release, main merge, original Studio overwrite or live trading until separately approved. This documentation is newer than the pinned staged code; it changes no runtime behavior.
