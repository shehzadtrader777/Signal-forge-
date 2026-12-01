# Signal Forge — Premium Experience and Super Guide Roadmap

Status: **development draft**. This document is a planning and acceptance reference, not evidence of production readiness or trading authorization.

## Product identity
- A clear international-facing fintech research workspace with consistent navigation, typography, theme tokens, accessible contrast, responsive cards, honest state labels and transparent data provenance.
- Avoid fabricated performance, unsupported 'AI accuracy' claims, exchange affiliation claims, or premature launch dates.
- Public marketing pages must be readable without login and cannot reveal private account data.

## Delivered in this draft branch (subject to CI and QA)
- Existing `/welcome` premium landing page preserved and expanded with a public roadmap and guide.
- `/pricing` responsive, informational plan preview with no checkout or invented prices.
- Curated read-only guide answers for onboarding, signal literacy, mode separation and account hygiene.
- Footer and mobile navigation links to public product information.

## Next acceptance gates
1. **Design system:** audit mobile widths (320–1440px), keyboard focus, heading structure, contrast, reduced motion and page load performance.
2. **Actual source reconciliation:** migrate the verified latest AI Studio export safely, preserving existing README, security rules and working code; scan exclusions and secrets before any code upload.
3. **Guide-only conversational AI:** server-side proxy with authentication/rate limits where needed, grounded retrieval exclusively from approved help documentation, injection-safe prompt handling, PII minimization, abuse controls, clear uncertainty and source references. Never expose credentials or exchange keys.
4. **Immutable authority boundary:** guide services must have no permission or callable route to place/cancel orders, change leverage, move funds, alter account permissions, change subscriptions or unlock live trading. Enforce authorization on the backend; UI disabling alone is insufficient.
5. **Subscriptions:** owner-approved plans, genuine pricing, user eligibility, trials, scan credits and quotas, webhook validation, refunds and ledger reconciliation before any payment buttons go live.
6. **Chart scanner:** pre-AI chart image gateway validating file magic, size, readability, relevance, rate limits and duplicate attempts. Use explicit uncertainty and clear rejection messages; never spend credits on rejected uploads.
7. **Account-scoped verification:** enforce RBAC and per-user data isolation at all backend boundaries; keep PAPER/DEMO/LIVE states separate and label all simulated results.
8. **Quality checks:** typecheck, tests, build, visual QA, accessibility smoke test, security audit, dependency review, CI green, code review and signed release approval.
9. **Release:** staged rollout with monitoring, rollback path, error budgets and feature flags; no production deployment or live-trading enablement from a draft PR.

## Super Guide product contract
The assistant explains features and workflows. It is **not** a trade execution agent, credential manager, investment adviser, account administrator or billing operator. Initially its curated static guide is informational and offline. A future AI-backed assistant needs separate development and verification. Its permitted output includes navigation help, explaining indicators, error troubleshooting and risk education. Personalized investment orders, guarantees and any financial/account action are out of scope.

## Owner controls
Administrators can later enable approved features per plan, quotas, regions and launch waves using server-verified entitlements and audit logs. Do not hard-code prices or silently enable premium access.

## No-merge conditions
Do not merge this PR until current source is reconciled, sensitive data scanning is complete, CI passes and UI is manually reviewed. Do not deploy Firebase production or activate LIVE trading as part of the UI work.


## Three-phase market expansion — 30 November 2026

The shared public market roadmap is data-driven and used by both public landing views. The existing brand, hero, navigation, pricing route and workspace remain intact. This is a UI foundation and implementation plan, not completed future-market infrastructure.

| Phase | Scope | Release state |
|---|---|---|
| 01 Cryptocurrency | Existing crypto research, signal workflows, spot/derivatives charts, isolated paper/demo | Current development focus; independent clearance pending |
| 02 Forex | Currency-pair research and signals only | Not released |
| 03 Options & Binary Options | Separate contract/expiry research and signals only, where lawful and approved | Not released; high-risk binary products require separate review |

### Expansion architecture contract

- Preserve the shared application shell, authentication, theme, navigation, subscription presentation and signal-card layout. Add asset classes through explicit market identifiers and separate capability descriptors rather than forks of the site. Roadmap data is presentation only and grants no access.
- Keep market-specific quote, timestamp, symbol, source, timezone, session and validation contracts; do not apply crypto price units or 24/7 assumptions to Forex. Store venue, market type, instrument identifier and timeframe together; do not join instruments solely by ticker.
- Preserve strategy, freshness, source evidence and signal issuance metadata. Forex research requires independent feed validation, pip/lot conventions, session handling and backtesting. Options require contract/underlying, strike, expiry and contract type. Binary products require separate suitability, regulatory and jurisdictional review and must not be represented as ordinary options or guaranteed-return products.
- New signal-only modules must not inherit order endpoints, exchange credentials, portfolio balances, automated execution or financial settlement authority. Missing market adapters, entitlements, provider evidence and regulatory approval must fail closed. No simulated or illustrative returns as verified performance.
- Future work: server-side typed market registry and adapters, independent market validation and evidence store, market-aware research filters, plan entitlements and region eligibility, accessibility and responsive authenticated workspace tests. No launch dates, prices or provider integrations are implied.
- Shared responsive roadmap now exists in source. Manual visual QA and exact-head CI remain required; isolated staging branch stays at the last verified commit until the new changes are reviewed. No merge, deployment, original AI Studio overwrite, or LIVE activation.


## Public macro-intelligence concept preview
Both public landing views now reuse a responsive, Forge-themed News Intelligence section. Visitors can select one of three hypothetical CPI consensus outcomes and read a conditional explanation; the default is neutral. Planned 1/5/15-minute reaction studies are clearly labeled, no actual releases, probabilities, signal feed, order capability or network requests are provided. Added browser interaction and layout checks across desktop/mobile and both premium themes. Manual visual QA and exact-head CI still required. Forex remains unreleased, original AI Studio and last-green staging branch remain untouched.
