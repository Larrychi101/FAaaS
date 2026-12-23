# Meta AI handoff: FAaaS Phase 0 foundations

Meta AI helped shape the FAaaS clickable prototype. This handoff reports the Phase 0 implementation built from the supplied solution architecture and production requirements. The prototype remains a UX reference; its shared name-keyed records and unauthenticated dashboard are not carried into the new foundation.

## Phase boundary

Phase 0 foundations are implemented. A later Meta AI source archive has since been integrated into the main Astro index and deployed to the dedicated staging Pages project as a visual preview. It is not a completed Phase 1 implementation: farmer/agent application persistence, plot capture, GreenScape inference calls, WhatsApp sending, Zoho synchronization, harvest/payment operations, and production records remain absent from the Phase 0 Worker. Existing production deployment files remain untouched.

## Built

- npm workspace for `apps/web`, `apps/api`, and `packages/shared`, with root lockfile and CI workflow.
- Hono Worker Phase 0 entrypoint: short-lived HS256 access JWTs (maximum 15 minutes), rotating refresh tokens, hashed refresh storage, server-side session and role lookup, agent OTP seam, request IDs, structured error logging, and RFC 9457 problem responses.
- Agent OTP attempts are capped and locked. Unknown phone requests return the same accepted response. Local OTP is logged only by local Wrangler; remote OTP fails closed until a provider is chosen. No SMS or WhatsApp delivery is claimed.
- Shared server-side role policy for agent-owned/community-scoped resources, aggregator assignments and pre-handoff PII, aggregate-only government views, HQ roles, and capability-limited service principals.
- D1 migration for ULID-shaped keys, typed E.164 phone/date checks, canonical location hierarchy, identity shells, agent scopes, aggregator assignments, consent, MFA/session/OTP state, append-only audit events, transactional outbox, integration events, idempotency keys, and auth rate limits.
- Mutation/audit/outbox batch helper and a local failure injection test proving all rows roll back together.
- CSV location validation/importer plus synthetic sample file. Sample rows are explicitly unverified; no official Abia location hierarchy is included.
- Satellite check interface only. The Sentinel-2 bridge discrepancy and remediation options are in `docs/DECISIONS.md`; no NDVI result or deployment is claimed.
- Separate dev/staging/production Wrangler configs and isolated Phase 0 Astro root/Pages config. Existing production Worker and its D1 migrations were not changed or deployed.
- Runbook, contradiction log, credential checklist, and this handoff.

## Verification evidence

Commands run after implementation:

```text
npm run typecheck  -> pass; Astro: 0 errors, 0 warnings, 0 hints
npm run lint       -> pass
npm test           -> pass: 6 policy tests + 2 API unit tests + 7 local Worker/D1 checks
npm run build      -> pass: existing app build and isolated Phase 0 one-page build
python apps/api/scripts/verify-foundations.py -> pass: 4 checks (empty schema, append-only audit, mutation/audit/outbox rollback, invalid location import rejection)
python apps/api/scripts/import-locations.py data/locations/sample-unverified.csv -> valid: 6 unverified synthetic locations
git diff --check   -> pass
```

Local Worker checks include unauthenticated and expired-token rejection, RFC 9457 content type, OTP lockout, OTP login, refresh rotation and reuse rejection, and D1 rollback. Policy-layer tests cover agent A vs agent B farmers/tasks/plots, self-role/scope escalation, aggregator assignment and pre-handoff PII, government PII/geometry denial, unauthenticated principals, and service capability limits.

SR-9 has **not passed its staging release gate**. Route-level tests for farmer/plot/task/lot exports are pending the later phases that add those routes; the current Phase 0 tests exercise the authorization policy directly. The remote staging Worker health and web root were smoke-checked, but the complete SR-9 suite has not been run against remote staging.

## Blocker to staging verification

Cloudflare OAuth access has been restored. Staging resources, Phase 0 API, and isolated Pages site are deployed. The remote D1 migration succeeded and the Worker health endpoint returned `{"ok":true,"service":"faaas-api","phase":0,"environment":"staging"}`. The stable Pages project URL returned HTTP 200. The formal SR-9 staging gate remains open.

Staging resources:

- D1 `faaas-staging` (`e6c71eaa-f101-4d7c-a5ff-12482c7af341`), migration `0001_foundation.sql` applied; `users` and `locations` were verified empty.
- R2 `faaas-assets-staging`.
- Queues `faaas-staging-analysis`, `faaas-staging-analysis-dlq`, `faaas-staging-integration`, and `faaas-staging-integration-dlq`.
- Worker `faaas-api-staging`: `https://faaas-api-staging.sologid-technology-hub.workers.dev`; current deployed version `c1c3e6ab-a381-4012-a407-fe0ff4e7c01d`.
- `AUTH_SIGNING_KEY` was set as a Worker secret; its value was not printed or committed.
- Pages project `faaas-web-staging`: `https://faaas-web-staging.pages.dev/` (HTTP 200). Latest deployment URL printed by Wrangler: `https://c5133330.faaas-web-staging.pages.dev`; this preview hostname returned a TLS handshake failure from this Windows client, while the stable project URL worked.
- Latest source archive deployment: `https://cfb3b746.faaas-web-staging.pages.dev`; Wrangler completed upload of 59 files. Stable `https://faaas-web-staging.pages.dev/` returned HTTP 200 and serves the updated Astro/React page.
- The isolated Phase 0 Astro output builds at `apps/web/dist-phase0`.

To redeploy the Phase 0 web shell:

```powershell
cd apps/web
npm run build:phase0
npx wrangler pages deploy dist-phase0 --project-name faaas-web-staging --branch phase0
```

Do not use the existing `faaas-web` project or production D1/Worker config. Run route-level SR-9 tests against staging before claiming the release gate passed.

## Decisions for review

- Provider for agent phone OTP is undecided; remote OTP fails closed.
- HQ OIDC/magic-link and MFA implementation remains a seam; no HQ user was created.
- Official Abia hierarchy source/licence and Awomukwu/Oloko pairing remain unresolved (OQ-4).
- Phase 0 production resource IDs and secrets are intentionally absent; production remains empty.
- `npm install` reported 9 dependency audit findings (2 low, 3 moderate, 3 high, 1 critical). Review/remediate the dependency tree before production promotion; no forced dependency upgrades were applied.
