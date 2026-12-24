# Phase 0 decisions and contradiction log

Date: 2026-12-22. Source of product/security decisions: `FAaaS_Solution_Architecture.md` and `FAaaS_Production_Requirements.md`. Source of repository facts: the files present in this checkout.

## Contradictions and resolution

| Topic | Repository fact | Requirements | Resolution |
|---|---|---|---|
| Phase boundary | Existing UI/API contains farmer and agent applications, plot analysis, GreenScape calls, WhatsApp and Zoho queue consumers, aggregator workflow and payments UI | Phase 0 only; no application flows, model calls, outbound messages, CRM sync or payments | Preserved the existing files and existing deployment config. Created a separate Phase 0 Worker entry/config and a minimal `/phase0/` shell. No existing production config or deployment was changed. Existing routes remain legacy work that must not be used as proof of Phase 0 readiness. |
| Package structure | `apps/web` and `apps/api` exist, but no root workspace, shared package, CI, or tests existed | Root workspace and `packages/shared` are required | Added npm workspaces and shared role/types package without moving or deleting app code. |
| API authentication | Existing Worker uses password login and opaque 8-hour sessions for HQ/agent/aggregator | Phase 0 calls for short-lived JWT access, rotating refresh, agent OTP seam, HQ role split and MFA seam | Phase 0 auth is implemented in a separate entry point with 15-minute JWT access, refresh rotation, OTP provider seam, and roles. Existing login remains unchanged and does not satisfy this gate. |
| D1 model | Existing migrations include UUIDs, `profile_json`, app-record collections, and business tables from later phases | Phase 0 requires ULIDs, normalized identity/location shells, typed E.164 phones, versions and explicit consent/audit/outbox records | Added a separate empty-database migration directory. Existing numbered production migrations are untouched. The production foundations config requires a new empty D1 database; it must not point at `faaas-prod`. |
| Production data | Existing deployment docs describe a production D1 and prior production deployments | Production starts empty and may not be seeded | No remote migration, deployment, resource creation, or production write was performed. The phase0 migration contains schema only. Synthetic location sample is a separate explicitly unverified CSV. |
| Sentinel-2 bridge | No `faaas-sentinel2-bridge`, `server.js`, or bridge source file exists in this repository | Supplied docs identify an unsafe Express prototype that claims NDVI but does not compute it | Treated the described bridge as unverified and out of scope. No bridge code was copied or deployed. Phase 0 provides only `SatelliteCheckProvider` types. Later remediation: obtain source, verify a real Statistical API response, parse/validate returned values, add authenticated access and restrictive CORS, then test separately from GreenScape. |
| Location authority | No official Abia hierarchy dataset or license is present | Official source required; OQ-4 unresolved; Awomukwu/Oloko pairing requires resolution | Added importer and synthetic sample only. Nothing is labelled official or verified. Import must reject duplicate IDs/codes/parent-level errors/orphans. Awomukwu/Oloko remains blocked pending official-source resolution. |
| Runtime deployment | Existing `apps/api/wrangler.legacy-production.toml` targets the existing production service/resources and old migrations | Phase 0 needs offline emulation plus dev/staging/production config as code | Archived the old default as `wrangler.legacy-production.toml`. Phase 0 configs use explicit `wrangler.phase0.*.jsonc` names; current full-app staging candidate is `wrangler.review-staging.jsonc`. Dev uses local emulation and a dev-only signing-key variable; staging/production need new empty D1 IDs and credentials before remote deployment. |
| Astro diagnostics | `astro check` found four pre-existing routes with a missing opening Astro frontmatter delimiter; the static build had hidden the diagnostics | CI must fail on Astro type/diagnostic errors | Added the missing delimiters in aggregator/contact/privacy/terms routes. No page behavior or product flow changed. |
| Staging web output | Existing Astro build includes Phase 1+ routes and React dashboards | Phase 0 must not expose application, plot analysis, payments, or integration workflows | Added an isolated Astro Phase 0 root and Pages config. Staging deploy uses `dist-phase0`, not the existing app's `dist`, so the Phase 0 deployment contains only the minimal shell. |

## Assumptions and deferred decisions

- The existing Cloudflare deployment is not the Phase 0 staging environment. Staging will be a separate Worker/D1/R2/Queue resource set.
- The production foundation database will be newly created and empty. The old production database is not reused because its schema contains later-phase data models and migrations.
- HQ authentication is represented by `hq_ops` and `hq_admin` roles; external OIDC/magic-link provider and MFA implementation are seams. This phase does not provision production HQ users.
- Agent OTP requests return a generic accepted response for unknown phone numbers. Local OTP codes are logged only in local dev. No SMS or WhatsApp delivery is simulated.
- Farmer identity remains a phone-linked identity shell; optional farmer login is not needed to build Phase 0 schema and auth seams. OQ-1 is deferred to Phase 1.
- No national location authority or data license is assumed. CSV rows marked `verified` require a separately reviewed official source before import.
- `audit_events` is append-only by SQLite triggers. State-change integrations must use the shared D1 batch helper so mutation, audit and outbox are in one transaction.
- Phase 0 has no PII/geometry business route. Route-level access log tests are pending for the phases that introduce those routes; policy tests verify denial now.
- No app lint tool was present. Current CI lint gate uses TypeScript/Astro diagnostics; dedicated lint rules can be added without expanding product scope.
- The supplied specs’ legacy implementation notes are not endorsements of working integrations or production outcomes. Repo facts are listed separately from those claims.

## Pinned GreenScape facts

The supplied model version, checkpoint SHA256 and class order are recorded in `packages/shared/src/index.ts`. No model service is called by the Phase 0 Worker, and no model accuracy statement is made.
# Meta AI frontend archive integration

- The later frontend archive supplied `App.tsx`, `index.css`, and 23 assets. The main Astro index now loads the supplied React app and its CSS; container-only asset URIs were rewritten to local imports. The archive's `.clippy` workspace manifest was excluded as editor metadata.
- Its prototype action client calls `POST /actions`, but the staging Phase 0 Worker does not implement that action contract. Per the frontend handover, no backend endpoint was invented. The public page can be previewed locally, but its farmer, agent, and waitlist submissions cannot be represented as staging-persisted until Phase 1 endpoints are implemented.
- Prototype sample record initialization and empty-collection seeding are gated by `VITE_ENABLE_DEMO_DATA`; the default is false. Save failures on farmer, agent, and waitlist onboarding now stop the success path instead of displaying local-only data as saved.
- The archive includes prototype-only operational fixtures and unsupported partner/program examples. They are not enabled as default records. Before a staging-for-partners release, review and remove or explicitly label unsupported static claims and replace those records with verified program configuration. Do not treat the archive as evidence of real farmers, partners, results, NDVI, or government integrations.
- The archive did not include `faaas-sentinel2-bridge`, a bridge URL, official GIS/Sentinel provider details, or a configured WhatsApp bot number. No bridge or provider integration is claimed.
