# Signal Forge — original app synchronization handoff
Date: 2026-12-01. Base: 6fc7dbc684d401b9c43c88f92fbcb055f0398c07 (PR #9, merged).
Status: review candidate; not an original AI Studio update or production release.

## Scope
Shared Dark Forge / Light Forge appearance preference across public welcome/pricing and internal shell, including dashboard tiles, navigation and authentication presentation. Legacy surface palette bridge is deliberately scoped: status, warning and buy/sell meaning must remain intact. Existing dashboard tile order is preserved; obsolete per-tile local palette choices are superseded by global Dark/Light.
Move public spot feed diagnostics and continuous stream status into one collapsed Settings → Exchange Controls panel. Dashboard retains exchange control functionality and a diagnostics link. Opening/closing does not start server streams or authorize orders. Guest controls remain disabled; server-side owner authorization remains authoritative. Exact repeated-render cause in imported AI Studio preview remains unproven.
No changes to Firebase config, user records, server auth, credentials, trading logic, permission checks, market-data contracts or LIVE controls.

## Owner-operated synchronization
1. Complete all CI on the exact PR head, review changed files and obtain genuine technical approval. Preserve protected main and previous staging snapshots. Do not import an unreviewed candidate into the original app.
2. Confirm the intended existing original Signal Forge AI Studio project identity. Back up its current source/export, environment configuration references (not secret values in exports or chat), project settings and Firebase project/database identity using the owner's secure environment. Compare its source against reviewed main; if it has unique edits, reconcile rather than overwrite. Treat original import/export as potentially containing sensitive files.
3. AI Studio GitHub import is a one-time copy, not proof of ongoing synchronization. Use an existing-project update mechanism only if supported and verified in the owner's UI. If the UI only supports creating a separate app, stop before replacing anything; preserve original project and use an explicit owner-approved source reconciliation process. Do not create a new Firebase project or migrate users.
4. In the existing authorized environment, confirm existing authentication and backend config remain intact. No duplicate account/sign-in setup required in temporary previews. If session origin changes, do not bypass Firebase or copy authentication tokens; report actual error and resolve authorized configuration securely.
5. Acceptance: inspect public home, welcome, pricing, login, dashboard (including bottom sections), signals, Trading Desk, history, portfolio, watchlist, alerts, charts/backtesting, settings, admin, mobile menu and dialogs in both themes. Check selected mode, timeframe, countdown (next evaluation, not signal promise), historical age labels, exactly one collapsed diagnostics location, no repeated panel, no horizontal clipping and legible status text. Guest automated checks are not authenticated owner acceptance.
6. Compare resulting source against reviewed commit, record exact revision, backup reference and owner acceptance. No publish/deploy, LIVE unlock, credential sharing, public unvalidated signals or production migrations. Historical calibration and independent security release clearance remain separate gates.

## Rollback
If visual regressions, authorization failures or source mismatches occur, stop synchronization and retain the previous original project source. Restore only from verified backup with explicit owner approval. Never bypass security or disable branch protection.

## Consolidated offline research
PR #5 offline research and its test workflow are included in the same final PR; PR #7 changes already exist in the merged base. Require the research workflow alongside the existing application, container, Firebase and security checks on the exact final revision. Synthetic fixtures are explicitly labeled and cannot qualify for the historical research criterion. Historical provenance is never attested by the module. No runtime connection, strategy promotion or execution authorization is added. Original application source parity and authenticated acceptance remain required.
