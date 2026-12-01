# Short public account ID — migration design (not implemented)
## Current verified checkpoint
At 7a74189, src/lib/firebase.ts returns SF- plus Firebase UID and syncUserProfile writes that value on every sync. firestore.rules requires exactly SF- plus userId and prevents changes to existing publicId. Auth.tsx renders and copies the computed string. Do not truncate, hash modulo a billion, or change the displayed ID alone: these methods do not establish uniqueness or durable allocation.
## Proposed design
- Preserve Firebase UID, authentication, all existing users/{uid} document paths and subcollections. Public account ID is not a credential.
- Use exactly SF- followed by nine decimal digits (100000000–999999999), randomly generated from a cryptographically secure RNG.
- Use a trusted backend with verified Firebase authentication and bounded retries. Atomically reserve publicAccountIds/{candidate} and store the candidate on the owning profile, reading the existing assignment first. Return an already assigned ID on repeated requests. No public registry enumeration or arbitrary client writes.
- Keep legacy publicId intact during rollout; add a separately protected shortPublicId field. Clients cannot set or modify it. Deploy compatible rules before the writer; keep legacy fallback explicitly labeled until a short ID exists. The UI reads the persisted assignment, never computes one from the UID. Support and referrals resolve IDs via authorized, rate-limited backend flows only.
- Validate the new field's format, immutability, and ownership; account deletion must not cause reuse. No secrets in source or browser code.
## Required tests before integration
Concurrent allocation for same UID; forced collision for different UIDs; retry exhaustion; authenticated versus unauthenticated calls; cross-account write/read denial; old profile migration; existing profile updates; registry uniqueness and non-enumeration; UI copy/loading/failure behavior; Firestore emulator integration; rollback and retry behavior. Verify on the separate testing Firebase project before considering production. Preserve live trading disablement and existing security gates.
## Release boundary
This document and the offline HTML design review are proposals on a separate branch. No Firebase rules, secrets, authentication, runtime trading, production deployment or main branch are changed. A protected merge requires independent review, fresh CI and authenticated staging browser checks. External demo order fills, real profitability, and learning validation are separate evidence gates.
