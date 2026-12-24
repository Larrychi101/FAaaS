# FAaaS repository instructions

## Repository status

- This is an npm-workspaces monorepo: `apps/api`, `apps/web`, and `packages/shared`.
- The product is field assurance and traceability for the Ikwuano Rice and Roots pilot.
- Treat `docs/FAaaS_Solution_Architecture.md`, `docs/FAaaS_Production_Requirements.md`, `docs/DECISIONS.md`, and `README.md` as product/security constraints.
- Phase 0 is an isolated foundations release. Do not merge existing prototype behavior into it or describe prototype routes/integrations as working Phase 0 capabilities.
- Preserve the existing production and prototype deployments. Phase 0 API uses `phase0-entry.ts`, its Phase 0 Wrangler configs, and `migrations/phase0`; the existing API entry and root Wrangler config are legacy work.

## Setup and commands

Prerequisites: Node.js 20+ (CI uses Node 22) and Python 3.10+ (CI uses Python 3.12).

```powershell
npm ci
python apps/api/scripts/verify-foundations.py
npm run typecheck
npm test
npm run dev
```

`npm run dev` starts the Phase 0 Worker and the isolated web shell together at `http://localhost:4321/`. It does not require real provider credentials. OTP codes are logged only in local Wrangler output.

Useful root commands:

```powershell
npm run build
npm run typecheck
npm run lint
npm test
npm run dev:api
npm run dev:web
```

Run a single test file:

```powershell
node --experimental-strip-types --test packages/shared/src/policy.test.ts
node --experimental-strip-types --test apps/api/src/phase0.test.ts
python apps/api/scripts/verify-foundations.py
node apps/api/scripts/sr9-local.mjs
```

Python location validation (no database import):

```powershell
python apps/api/scripts/import-locations.py data/locations/sample-unverified.csv
```

The web workspace also has:

```powershell
npm run dev --workspace faaas-web
npm run typecheck --workspace faaas-web
npm run build --workspace faaas-web
npm run build:phase0 --workspace faaas-web
npm run preview --workspace faaas-web
```

The staging build template is `apps/web/.env.staging.example`; copy it to `apps/web/.env.staging` only when building a staging preview. Use `PUBLIC_API_URL` or `VITE_API_BASE_URL` for API origins. Never put credentials in `VITE_*` variables.

## Architecture

- `packages/shared/src/index.ts` owns shared roles, role/scope authorization, problem codes, pilot scope, GreenScape model metadata, and integration provider interfaces.
- `apps/api/src/phase0-entry.ts` is the Hono Cloudflare Worker entry point for Phase 0. It handles request IDs, RFC 9457 problem responses, JWT/refresh sessions, OTP seams, location listing, and dev-only fixtures.
- `apps/api/src/foundation.ts` contains transaction helpers for mutations: D1 batch operations must keep a business mutation, append-only audit event, and outbox event atomic.
- `apps/api/migrations/phase0/` is a separate empty D1 foundation schema. It uses ULIDs, normalized location identity, role/scope shells, consent/audit/outbox records, idempotency keys, and auth tables. Do not apply these migrations to `faaas-prod` or reuse it as the Phase 0 database.
- `apps/api/wrangler.phase0.dev.jsonc`, `wrangler.phase0.staging.jsonc`, and `wrangler.phase0.production.jsonc` are the Phase 0 environment boundaries. The existing `wrangler.legacy-production.toml` and `apps/api/src/index.ts` belong to the legacy/prototype API.
- `apps/web/src/pages/index.astro` loads the supplied Meta AI prototype. `apps/web/phase0-app/src/pages/index.astro` is the isolated Phase 0 shell built to `dist-phase0`.
- `apps/web/src/components/` contains legacy dashboard, application, plot, and integration UI. Route and provider status must be checked against `API.md`; existing components can call routes that the Phase 0 Worker does not implement.
- `services/greenscape/` is a separate Python/Modal image-analysis service; Phase 0 does not call GreenScape or claim that plot analysis is available.
- `data/locations/sample-unverified.csv` is synthetic and explicitly unverified. `apps/api/scripts/import-locations.py` validates hierarchy, ULIDs, duplicate codes, and parent relationships before import.

## API and data conventions

- API errors use `application/problem+json` and shared problem codes from `PROBLEM_CODES`.
- Every request has an `x-request-id`; Phase 0 generates a ULID if the client does not supply one.
- Use `authorize(principal, action, resource)` from `@faaas/shared` for role and scope checks. Preserve the role-specific PII, geometry, community, assignment, and service-capability rules.
- Mutation routes should use `auditedMutation(db, mutation, context)` and `D1Database.batch()` so state, audit, and outbox changes commit together. Do not split these writes across separate operations.
- Optimistic updates use `If-Match: "<version>"`; use `assertIfMatch()` instead of accepting a missing or mismatched version.
- IDs in Phase 0 tables are 26-character ULIDs and timestamps are ISO strings. New schema constraints should match the migration conventions.
- OTP requests must remain generic for unknown agents. Agent OTP delivery is remote-disabled until an approved provider exists; dev-only codes may only be logged in local development.
- Authentication uses 15-minute access tokens and rotating refresh sessions. Do not weaken TTLs or reuse revoked refresh tokens.
- Location rows must not be labelled verified unless there is a separately reviewed official source and license.

## Frontend conventions

- Astro is the static shell/framework and React is used for interactive components.
- Keep public API configuration build-time based. Do not fall back from staging configuration to the production Worker.
- `VITE_ENABLE_DEMO_DATA` defaults to false. Demo/sample records must remain gated and must not be represented as persisted submissions.
- Do not implement or report `/actions`, `/auth/me`, `/agent/dashboard`, `/aggregator/dashboard`, farmer/agent application routes, or plot-analysis routes as completed unless they exist in the deployed Phase 0 Worker and have route-level tests.
- A failed web API call must not enter a success path or claim that a submission was saved.

## Verification boundaries

- CI runs migration verification, synthetic location validation, typecheck, lint, tests, and all builds.
- `npm test` runs shared policy tests and API Phase 0/SR-9 checks.
- `npm run lint` is workspace lint/type diagnostics; it includes `astro check` for the web workspace.
- Staging is a separate Worker/D1/R2/Queue resource set. Do not deploy against or migrate `faaas-prod`.
- Do not run remote migrations or deployments unless the target is explicitly identified and confirmed. Use the staging and production Wrangler configs only for their named environments.
- The local SR-9 script creates temporary Wrangler state and exercises health, auth, OTP lockout, refresh rotation, RFC 9457 errors, and D1 transaction rollback.
