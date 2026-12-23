# Phase 0 runbook

## Local development

Prerequisites: Node.js 20+ and Python 3.10+. From repository root:

```powershell
npm ci
python apps/api/scripts/verify-foundations.py
npm run typecheck
npm test
npm run dev
```

The last command starts API and web together. The local API uses Wrangler D1/R2/Queue emulation and does not require Cloudflare or provider credentials. The configured OTP provider logs a one-time code only in local dev logs.

Validate the unverified synthetic location sample with:

```powershell
python apps/api/scripts/import-locations.py data/locations/sample-unverified.csv
```

## Staging status and deploy

Staging resources already provisioned:

- D1 `faaas-staging`, ID `e6c71eaa-f101-4d7c-a5ff-12482c7af341`.
- R2 `faaas-assets-staging`.
- Queues `faaas-staging-analysis`, `faaas-staging-analysis-dlq`, `faaas-staging-integration`, `faaas-staging-integration-dlq`.
- Worker `faaas-api-staging`, URL `https://faaas-api-staging.sologid-technology-hub.workers.dev`.
- Worker secret `AUTH_SIGNING_KEY` is configured without exposing its value.
- Remote migration `0001_foundation.sql` applied; initial `users` and `locations` counts were zero.
- Worker `/health` verified with `ok: true`, `phase: 0`, `environment: staging`.
- Pages project `faaas-web-staging` has the supplied Meta AI frontend deployed at `https://faaas-web-staging.pages.dev/`; stable URL returned HTTP 200. Latest deployment URL: `https://cfb3b746.faaas-web-staging.pages.dev`.

Do not create duplicate resources. The API and Pages site are live. The latest Wrangler Pages preview hostname is `https://cfb3b746.faaas-web-staging.pages.dev`; the stable project hostname returned HTTP 200. This is a visual preview only: `/actions` is not implemented on the Worker, so onboarding submissions are not end-to-end functional.

```powershell
cd apps/web
npm run build:phase0
npx wrangler pages deploy dist-phase0 --project-name faaas-web-staging --branch phase0
```

The project already exists. Verify the Pages URL and API health after deployment. Do not deploy to the existing `faaas-web` project or production Worker. When creating another Pages project with Wrangler 4.177+, use `pages project create ... --force` only for that initial creation; without it Wrangler may delegate to the Worker deployment path and reject the command.

The Phase 0 SR-9 staging release gate is still open. Policy tests pass locally, but route-level SR-9 checks for not-yet-implemented farmer/plot/task/lot/export routes remain pending later phases. Do not claim staging gate passed until the applicable route tests exist and pass.

For a fresh environment only, the staging setup sequence is:

1. Authenticate with `npx wrangler login` and confirm `npx wrangler whoami`.
2. Create/reuse staging-only resources, then update `apps/api/wrangler.staging.jsonc` with the returned D1 ID.
3. Set `AUTH_SIGNING_KEY` using Wrangler's prompt. Do not configure a fake SMS/WhatsApp provider.
4. Apply migration and deploy only against staging:

```powershell
cd apps/api
npx wrangler d1 migrations apply faaas-staging --remote --config wrangler.staging.jsonc
npx wrangler deploy --config wrangler.staging.jsonc
```

## Rollback and recovery

- Worker rollback: use Cloudflare Workers version rollback for the Phase 0 staging Worker, then run health and SR-9 tests. Do not point it at the previous production database.
- D1 migration rollback: migrations are forward-only. Use expand-contract, deploy compatible code, and add a forward correction migration; do not reverse applied migrations in place.
- D1 recovery: export staging before migration experiments. Backup destination and restore rehearsal details must be agreed before production readiness.
- Queue DLQ replay: Phase 0 has bindings but no queue consumer or replay UI. Inspect and preserve messages; replay tooling is deferred until a real Phase 1 integration exists.

## Security checklist before a staging release

- Confirm staging D1 is empty before migrations and contains only synthetic fixtures afterward.
- Set `AUTH_SIGNING_KEY` in Cloudflare secret store; never put it in `.env`, config, or tickets.
- Verify `OTP_PROVIDER` is unset and agent OTP returns 503 remotely.
- Confirm Worker is using the Phase 0 entrypoint/config and not the existing production config.
- Run `npm run typecheck`, `npm test`, and the migration/transaction verification script.
- Ensure no real farmer/agent PII or production resources are used during tests.
