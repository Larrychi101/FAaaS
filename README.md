# FAaaS

FAaaS is a field assurance and traceability platform being prepared for the Ikwuano Rice and Roots pilot. The supplied architecture and requirements are the source of product/security decisions; the current prototype code is not production proof.

## Phase 0 foundations

Phase 0 is isolated from the existing prototype and its production deployment configuration. The new Worker entry point is `apps/api/src/phase0-entry.ts`; the local Wrangler config is `apps/api/wrangler.phase0.dev.jsonc`; the empty schema is under `apps/api/migrations/phase0`. The Astro foundation shell is `/phase0/`.

Production foundations must use a separate, new, empty D1 database. Do not apply Phase 0 migrations to the existing `faaas-prod` database. Phase 0 contains no farmer/agent onboarding, plot capture, GreenScape calls, WhatsApp sending, Zoho sync or payments.

## Supplied Meta AI frontend

The delivered Meta AI React source and its 23 assets are integrated at the main Astro index. The Phase 0 shell remains available at `/phase0/`. Prototype sample record initialization and empty-collection seeding are off unless `VITE_ENABLE_DEMO_DATA=true` is set for a development build.

The main UI expects a `POST /actions` contract that the deployed Phase 0 Worker does not provide. Farmer, agent, and waitlist submissions therefore cannot be confirmed as saved in staging yet. See [API.md](API.md) for the exact contract and missing backend routes. The uploaded source is deployed as a staging visual preview at https://faaas-web-staging.pages.dev/; it is not an end-to-end release. The archive still contains prototype-only operational claims that need review before production.

For full-app review staging, copy `apps/web/.env.review-staging.example` to `apps/web/.env.staging`. `apps/web/.env.phase0-staging.example` is Phase 0 only; do not use it for the full app. See `apps/web/REVIEW-STAGING-PAGES.md` for the Pages settings plan.

```powershell
npm run build:staging --workspace faaas-web
```

## Run locally

From repository root, the normal setup takes five commands:

```powershell
npm ci
python apps/api/scripts/verify-foundations.py
npm run typecheck
npm test
npm run dev
```

The last command starts the isolated Phase 0 API and web shell together at `http://localhost:4321/`. Local D1/R2/Queue services are Wrangler-emulated; no real provider credentials are needed. Local agent OTP codes are logged in Wrangler output and are never sent to a provider.

Validate the sample location CSV with `python apps/api/scripts/import-locations.py data/locations/sample-unverified.csv`. The rows are synthetic and explicitly unverified. No official Abia State location source is included.

## Project layout

- `apps/web`: existing Astro prototype plus the Phase 0 static shell.
- `apps/api`: existing Worker plus isolated Phase 0 Worker and migration path.
- `packages/shared`: role and scope policy, shared types and stable problem codes.
- `docs/FAaaS_Solution_Architecture.md`: supplied solution architecture.
- `docs/FAaaS_Production_Requirements.md`: supplied production requirements.
- `docs/DECISIONS.md`: repository contradictions and Phase 0 decisions.
- `docs/RUNBOOK.md`: local/staging operation, rollout gate, and rollback notes.

See `docs/RUNBOOK.md` for staging setup. See `docs/DECISIONS.md` for existing prototype behavior that conflicts with production requirements and how it is isolated.

## Credentials checklist

Phase 0 local development needs no credentials. Before staging, create a least-privilege Cloudflare API token for Worker, D1, R2 and Queue operations and set `CLOUDFLARE_API_TOKEN` in the CI secret store. Create a random `AUTH_SIGNING_KEY` in Cloudflare Worker secrets for the Phase 0 staging Worker. Never paste either value into chat or commit it.

Agent OTP delivery provider is not selected. Do not configure or claim SMS/WhatsApp delivery. The staging endpoint fails closed until a provider is approved. Modal, Hugging Face, WhatsApp Cloud API, Zoho Bigin, and payment credentials are not Phase 0 requirements.

## Verification status

Run CI commands before making readiness claims. A local policy test is not the staging SR-9 release gate. Staging requires a real test Worker and test D1, synthetic fixtures, and route-level tests for every sensitive route that exists in that environment. Phase 1+ routes do not yet have Phase 0 route-level coverage.
