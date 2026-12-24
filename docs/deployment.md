# FAaaS deployment

> **Quarantined historical rollout notes. Do not run the commands in this file.** This file records earlier deployment and feature work and is not current deployment guidance. Gate 1B forbids deployment and remote migration applies. The legacy production Wrangler config is renamed and Phase 0 configs are quarantined under explicit names. Treat all URLs, cloud resource states, integrations, model health, and application flows below as unverified historical claims.

## Current implementation boundary

`apps/web` is an Astro app embedding the supplied React landing/dashboard; `apps/api` is a Hono Worker with D1 schema, R2 binding, queues, session/service-token authentication and WhatsApp verification. Source/config files from the private Hugging Face repo are integrated under `services/greenscape/pipeline`; Modal fetches `weights/best.pt` at runtime and verifies its SHA256. The checkpoint was downloaded to the local Hugging Face cache and verified as `0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413` (203,999,583 bytes).

The pipeline preserves the class order and logit bias, 4-flip plot TTA (with no-TTA/2-flip options for large tiles), class polygon minimum areas (10/30/30 m² for tall vegetation/grassland/cropland, otherwise 10 m²), and 0.4 m simplification tolerance. FLAIR validation context is mIoU 0.7162 excluding `other`, with tall vegetation 0.7885, grassland 0.5036 and cropland 0.6959. These are not local Nigeria/Abia accuracy claims; weak grassland and cropland boundaries require review.

## Configure Cloudflare

From repository root, authenticate and inspect the account:

```powershell
npx wrangler@latest login
npx wrangler@latest whoami
npx wrangler@latest d1 list
npx wrangler@latest r2 bucket list
npx wrangler@latest queues list
npx wrangler@latest kv namespace list
```

Reuse existing resources when present. Create missing resources with the requested names:

```powershell
npx wrangler@latest d1 create faaas-prod
npx wrangler@latest r2 bucket create faaas-assets-prod
npx wrangler@latest queues create greenscape-analysis
npx wrangler@latest queues create greenscape-analysis-dlq
npx wrangler@latest queues create faaas-whatsapp-outbound
npx wrangler@latest queues create faaas-zoho-sync
npx wrangler@latest kv namespace create CONFIG
```

Set returned D1/KV IDs in `apps/api/wrangler.legacy-production.toml`, then from `apps/api`:

```powershell
npm install
npx wrangler@latest d1 migrations apply faaas-prod --remote
npx wrangler@latest secret put API_SERVICE_TOKEN
npx wrangler@latest secret put GREENSCAPE_API_KEY
npx wrangler@latest secret put WHATSAPP_TOKEN
npx wrangler@latest secret put WHATSAPP_VERIFY_TOKEN
npx wrangler@latest secret put WHATSAPP_APP_SECRET
npx wrangler@latest secret put WHATSAPP_PHONE_NUMBER_ID
npx wrangler@latest secret put ZOHO_CLIENT_ID
npx wrangler@latest secret put ZOHO_CLIENT_SECRET
npx wrangler@latest secret put ZOHO_REFRESH_TOKEN
npm run build
npx wrangler@latest deploy
```

Secrets are entered into Wrangler's prompt locally and must not be committed. API authentication uses `Authorization: Bearer <API_SERVICE_TOKEN>`. The WhatsApp POST webhook requires Meta's `X-Hub-Signature-256` HMAC verified with `WHATSAPP_APP_SECRET`; GET verification uses `WHATSAPP_VERIFY_TOKEN`. The Worker accesses R2 through its bucket binding. Modal receives R2 imagery as a stream and writes artifacts through the authenticated Worker route, so no R2 S3 credentials are needed in Modal.
Set `API_SERVICE_TOKEN`, `GREENSCAPE_API_KEY`, `WHATSAPP_APP_SECRET`, and the provider tokens with the listed `wrangler secret put NAME` commands; Wrangler prompts for the secret value locally. Configure `ZOHO_FIELD_MAP_JSON` in Worker vars as a JSON object mapping Bigin field API names to one of `job_id`, `plot_id`, `status`, `model_version`, `analysed_area_ha`, or `review_flags`. WhatsApp outbound requires an approved Meta template named by `WHATSAPP_TEMPLATE_NAME`.

## Modal GreenScape GPU service

The deployed Modal function uses T4 GPU capacity. It downloads the private checkpoint from Hugging Face, checks its SHA256, receives R2 imagery streamed from the Worker, and uploads generated artifacts through the authenticated Worker endpoint. This path needs the existing Modal secret values `GREENSCAPE_API_KEY` and `HF_TOKEN`; it does not need R2 S3 credentials.

Deploy the app from the repository root:

```powershell
modal deploy services/greenscape/modal_app.py
```

Do not recreate the Modal secret unless rotating it. If it must be recreated, set `GREENSCAPE_API_KEY` and `HF_TOKEN` in the local PowerShell environment, then run:

```powershell
modal secret create greenscape-secrets `
  "GREENSCAPE_API_KEY=$env:GREENSCAPE_API_KEY" `
  "HF_TOKEN=$env:HF_TOKEN" --force
```

Modal uses per-second compute billing. See current [Modal GPU types and requirements](https://modal.com/docs/guide/gpu) and [pricing](https://modal.com/pricing). The `/health` endpoint verifies that the private model checkpoint is accessible and matches the pinned hash. The service does not claim Nigeria/Abia accuracy. Grassland/cropland boundary uncertainty must be flagged for human review.

## Web and smoke checks

```powershell
cd apps/web
npm install
$env:PUBLIC_API_URL = "https://YOUR-WORKER.workers.dev"
npm run build
npx wrangler@latest pages deploy dist --project-name faaas-web
```

Check API health at `https://YOUR-WORKER.workers.dev/health`. Verify WhatsApp GET challenge at `/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=...&hub.challenge=check`. POST analysis requests require provisioned farmer/plot/agent rows, a valid token, an R2 object, and the Modal pipeline. Analysis lookup by job UUID returns job state and evidence summary; listing evidence by plot requires the service token. Evidence flags create a pending review entry in `sync_events` for agent/HQ follow-up.

Set `API_SERVICE_TOKEN` only in the local PowerShell environment and send it as a bearer header when creating a job:

```powershell
$headers = @{ Authorization = "Bearer $env:API_SERVICE_TOKEN"; "Idempotency-Key" = "demo-job-001" }
$body = Get-Content .\test-analysis.json -Raw
$job = Invoke-RestMethod -Method Post -Uri "https://YOUR-WORKER.workers.dev/v1/plot-analyses" -Headers $headers -ContentType "application/json" -Body $body
Invoke-RestMethod -Uri "https://YOUR-WORKER.workers.dev/v1/plot-analyses/$($job.job_id)"
```

## Logs and rollback

```powershell
cd apps/api
npx wrangler@latest tail
npx wrangler@latest deployments list
npx wrangler@latest deployments status
npx wrangler@latest rollback
modal app list
modal app logs greenscape-inference
```

## Integrated FAaaS app

The React app shared in `Faaas+Landing.tar.gz` is integrated into Astro with its original styles and image assets. HQ users sign in with an account provisioned in D1. Sessions are random opaque bearer tokens stored hashed in D1, expire after eight hours, and are rate limited after failed logins. The archive's automatic sample-record writes are removed. Farmer, agent, and plot records use the structured D1 tables; other operational collections use `app_records`.

Farmer onboarding records a boundary by taking browser GPS readings at each corner; it requires location permission and rejects fixes with more than 35 m reported accuracy. Boundary area and perimeter are calculated from the GPS coordinates. The former simulated boundary and sample overlap controls are removed. The app does not claim to perform overlap detection.

The signed-in app has an **Analyse plot** action. It sends a short-lived R2 presigned URL to the browser, uploads the GeoTIFF directly to R2, submits an asynchronous job, and polls for evidence. The panel asks the operator to confirm the image CRS, GSD and nodata metadata, uses RGB bands 1, 2, 3, and uses the saved GPS polygon from D1. Keep the analysis flow in staging until migration, R2 credentials, CORS, and an HQ account are configured.

To preview the current integrated UI locally:

```powershell
cd apps/web
npm ci
npm run build
npm run preview -- --host 127.0.0.1
```

The preview check returned HTTP 200 and included the React hydration island. To provision the first HQ account after applying migration 0003, run this from `apps/api` and enter the password in the local terminal prompt (it is not echoed):

```powershell
node scripts/create-hq-user.mjs admin@example.com
```

The Worker needs an R2 S3 API token for presigning. Add it locally through Wrangler prompts; do not put values in `.env` or source files:

```powershell
cd apps/api
npx wrangler secret put R2_ACCESS_KEY_ID
npx wrangler secret put R2_SECRET_ACCESS_KEY
# Inspect existing bucket CORS first; setting the policy replaces the current rules.
npx wrangler r2 bucket cors list faaas-assets-prod
npx wrangler r2 bucket cors set faaas-assets-prod --file r2-cors.json
```

If the bucket already has CORS rules, merge the origins/methods/headers from `r2-cors.json` into the existing policy before applying it. This preserves other clients' access.

`R2_ENDPOINT_URL` and `R2_BUCKET` are non-secret Worker vars in `wrangler.legacy-production.toml`.

The previous Worker version observed during this rollout was `d522d576-0e82-49a0-bd7b-8802f5175f42`; from `apps/api`, roll back with `npx wrangler rollback d522d576-0e82-49a0-bd7b-8802f5175f42`. The previous Pages production deployment is `7ac3a4c9-29e1-4d3d-9549-f573f9d0f2d7`. Pages rollback is available through the Cloudflare dashboard or API:

```powershell
$headers = @{ Authorization = "Bearer $env:CLOUDFLARE_API_TOKEN" }
Invoke-RestMethod -Method Post -Uri "https://api.cloudflare.com/client/v4/accounts/cb4b122bccb123443f742b8795c87f0e/pages/projects/faaas-web/deployments/7ac3a4c9-29e1-4d3d-9549-f573f9d0f2d7/rollback" -Headers $headers
```

The Pages rollback API requires a Cloudflare API token with Pages Write permission. The Worker rollback command uses the Wrangler OAuth session.

Do not change production DNS until staging and workers.dev smoke checks pass and the owner explicitly approves cutover. D1 data migrations are not automatically reversed by Worker rollback; back up and plan any schema reversal separately.

## Cloudflare deployment check (2026-12-21)

- Wrangler authenticated to account `Sologid Technology Hub` (`cb4b122bccb123443f742b8795c87f0e`). Existing D1, R2, queues and KV resources matched `apps/api/wrangler.legacy-production.toml`; no duplicates were created.
- Remote D1 migration status reported no pending migrations. A read-only remote schema query confirmed the expected tables and indexes.
- A temporary object was uploaded to the remote `faaas-assets-prod` bucket, downloaded with a matching SHA-256, and deleted after verification.
- `npm run build` passed in both `apps/api` and `apps/web`.
- Worker `faaas-api` deployed as version `77519877-7817-4ff6-807f-2a615bbe6e09`; its configured `GREENSCAPE_API_URL` points to Modal. `/health` returned `{"ok":true,"service":"faaas-api","model_version":"greenscape-champion-epoch6-tta-bias-v1"}`.
- Pages production deployment `acb413f1-d392-4ceb-b1f8-5c52af7241d3` is available at `https://acb413f1.faaas-web.pages.dev/` and returned HTTP 200. The previously shared deployment `https://523c0101.faaas-web.pages.dev/` also returned HTTP 200. The project alias `https://faaas-web.pages.dev/` did not resolve from this verification environment.
- Modal is deployed at `https://larrychi101--greenscape-inference-fastapi-app.us-east.modal.run`. Its `/health` returned `ok: true`, `model_ready: true`, `gpu: Tesla T4`, and checkpoint SHA256 `0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413`.
- Full inference job verification remains pending: production D1 currently has no agents, farmers, plots, or imagery assets, and no GeoTIFF sample is present in the repo. No test records were inserted into production.
- Hugging Face Space creation was attempted through the authenticated CLI. It was blocked by account plan: Hugging Face returned `402 Payment Required` for a private Docker Space, and protected visibility returned `403` because PRO is required. No Space or GPU hardware was created and no GPU charges have started.
- The Cloudflare Worker streams imagery from R2 to Modal and accepts authenticated artifact uploads back into R2 without S3 credentials. Both the Worker build and live health check pass.

## Integrated dashboard rollout (2026-12-21)

- Applied remote D1 migration `0003_app_auth_records.sql` to `faaas-prod` (`faec5187-0700-4408-b710-1cc1148342a8`).
- Confirmed the analysis, WhatsApp, and Zoho queues already existed; no duplicates were created.
- Set R2 bucket CORS for the Pages project and local development origins. A temporary object was uploaded to remote R2, downloaded, SHA-256 checked, and deleted.
- Deployed Worker version `87488a0f-cde8-47d7-8698-1dd0d9051242` at `https://faaas-api.sologid-technology-hub.workers.dev`. `/health` returned `ok: true` and model version `greenscape-champion-epoch6-tta-bias-v1`.
- Deployed Pages production version `88aeac22-f597-4a07-9671-e0599e1085c4` at `https://88aeac22.faaas-web.pages.dev`. Wrangler confirms the deployment is Production. The request from this verification environment could not resolve that pages.dev hostname, so a direct HTTP smoke check was unavailable here.
- Modal health returned `ok: true`, `model_ready: true`, GPU `Tesla T4`, and the expected checkpoint SHA256 `0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413`.

The dashboard is deployed but the first HQ login and real plot upload still need local setup. The Worker currently has `API_SERVICE_TOKEN` and `GREENSCAPE_API_KEY`; it does not have R2 S3 credentials, WhatsApp credentials, or Zoho credentials. Create a bucket-scoped R2 S3 API token with Object Read & Write access in the Cloudflare dashboard, then enter its values locally through Wrangler:

```powershell
cd apps/api
npx.cmd wrangler@latest secret put R2_ACCESS_KEY_ID
npx.cmd wrangler@latest secret put R2_SECRET_ACCESS_KEY
node scripts/create-hq-user.mjs lawrence@sologid.com
```

Wrangler prompts locally for each R2 credential. The HQ script prompts twice for a password of at least 14 characters without echoing it. Then sign in to the Pages URL above and create/select the farmer and plot records, capture the plot boundary with browser location permission, and submit a GeoTIFF for analysis. Production currently has no farmer, plot, or imagery records, and there is no sample GeoTIFF in this repository, so no real analysis job has been run.

WhatsApp and Zoho remain unconfigured. To enable them when provider credentials are ready, use `npx.cmd wrangler@latest secret put WHATSAPP_TOKEN`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_APP_SECRET`; for Zoho, set `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, and `ZOHO_REFRESH_TOKEN` the same way. Do not put values in source files or chat.

## Public landing and agent portal (2026-12-21)

- The public marketing page is `/` and does not require sign-in.
- HQ operations and the existing record-management UI are at `/hq/` and still require an HQ account.
- The private, read-only agent dashboard is at `/agent/`. It shows the signed-in agent's assigned farmers and plots, claimed area, latest analysis status, and review flags. The API filters all results by that agent's D1 `agent_id`.

## HQ operating workflow (2026-12-21)

The live `/hq/` dashboard supports the core operating path:

- Review and approve/reject agent applications. Approval creates the agent record, Agent ID, and starter tasks.
- Create agent records and provision/reset agent portal email and password from the HQ screen. Passwords are PBKDF2 hashed in the Worker and are not stored in plain text.
- Review farmer applications, assign an agent, and approve/reject. Approval creates the farmer D1 record.
- Add or reassign farmers; record plot boundaries from longitude/latitude pairs; assign field tasks and track completion.
- Queue GreenScape analysis for a saved plot, review class/area/confidence flags and job status, request field follow-up, or mark evidence reviewed. Authorized HQ users can download the private mask, confidence, polygons, and evidence artifacts through the Worker.
- Register aggregators, create harvest lots, record delivery, calculate the configured 95% farmer / 5% FAaaS split, and mark payment paid.

Harvester lots are stored in the D1 `lots` table. Aggregator contacts, delivery records, payment records, and tasks currently use the existing `app_records` collection store; these need normalized business tables, payment evidence/receipt capture, and stronger reconciliation before production settlement workflows. Plot boundary entry in HQ accepts coordinate pairs; field capture and geometry review remain the agent's responsibility. GreenScape does not infer yield or crop variety, and Nigeria-specific accuracy requires local labelled validation.
- Migration `0004_agent_portal.sql` creates separate agent accounts and sessions without changing existing HQ accounts. Agent and HQ roles share the rate-limited login endpoint but receive separate session tables.
- The public home reuses the full landing experience from the supplied source, including the desktop/mobile navigation, Get Started menu, What is FAaaS, How it works, Your local agent, Cost & trust, pilot/clans/vision, Awomukwu story, FAQ, application criteria, and area checker. Public-only actions do not attempt authenticated D1 writes.
- Latest Pages production deployment `e83d0a1d` is at `https://e83d0a1d.faaas-web.pages.dev`; Worker version `3dbf6b2e-e116-4a86-9b96-e6934f785a3e` remains deployed. D1 reports no pending migrations. Wrangler lists Pages as Production; direct page/API HTTP checks from this environment fail during DNS resolution.

To provision an agent, first create or confirm the agent record in HQ so it has a D1 ID or `unique_agent_id`. Then run this locally and enter a password when prompted:

```powershell
cd apps/api
node scripts/create-agent-user.mjs agent@example.com AGT-IKW-014
```

Use that email and password at `/agent/`. Accounts do not self-enroll. The agent portal is read-only in this release; agents contact HQ for roster changes and evidence review.

## Agent application and starter tasks (2026-12-21)

The public landing page's **Apply as Agent** action opens the production onboarding form. It accepts applicants from all 36 Nigerian states and the FCT, and collects state, LGA, community/work area, name/phone, role fit and languages, ID and guarantor details, agreement method/acknowledgement, and a four-digit WhatsApp PIN. Submissions are rate-limited and saved as `pending` applications; the PIN is stored only as a keyed HMAC. Submitting does not activate an agent account. HQ reviews the application and assigns territory after approval.

HQ reviews applications at `/hq/agent-applications/`. Approval creates the agent D1 record and these four tasks in the HQ task collection:

1. Introduce the agent to local community contacts and farmer groups.
2. Verify and onboard farmers in the agent's village/ward.
3. Confirm farmer names, phone numbers, and preferred languages.
4. If the agent can walk: meet farmers and walk one farm. Otherwise: make phone-first introductions.

After approval, HQ should obtain the agent's email and provision portal credentials with `node scripts/create-agent-user.mjs <agent-email> <agent-id-or-code>` from `apps/api`. The agent then signs in at `/agent/` and sees the assigned farmers, plots, latest analysis status, and starter tasks.

The application schema is migration `0005_agent_applications.sql`. Worker version `6c40c320-b3ca-4722-92e2-5f5fa5cfe78f` and Pages deployment `8ff93c65` were published. The API and web builds passed; direct HTTPS checks remain unavailable from this environment because its DNS lookup fails for Cloudflare hostnames.

## Farmer intake, postcode reference, and dashboard cleanup

- `/hq/` now uses the live-data HQ dashboard. It shows D1 counts and real farmer/agent/plot rows, plus pending farmer applications; empty databases display empty states rather than seeded examples.
- The landing page's **Apply as Farmer** button opens `/apply/farmer/`. The form captures the farmer's name and phone, crop and approximate area, land access, Ikwuano clan/ward/community/village, preferred language, consent, the assigned agent code, and an optional farm postcode.
- Submissions are rate-limited and stored as pending `farmer_applications` assigned to the matching Ikwuano agent. `/agent/` lists those applications, postcode lookup data where available, and a call action. The address code is not treated as the farm boundary; the agent must walk and verify the plot before creating a plot for GreenScape.
- Agents can submit GreenScape analysis for plots assigned to them once the saved plot contains a field boundary. D1 and API checks enforce the agent's `agent_id` scope. GeoTIFF uploads go directly to R2.
- The official NIPOST developer integration is described at [postcode.gov.ng/integration](https://www.postcode.gov.ng/integration). NIPOST provides developer API/SDK/bulk access through its integration process, but the exact approved lookup endpoint and credentials are deployment-specific. The Worker proxy is `GET /v1/postcodes/lookup?code=...`; configure `NIPOST_POSTCODE_LOOKUP_URL` as a Worker var and store `NIPOST_API_KEY` with `npx.cmd wrangler@latest secret put NIPOST_API_KEY`. Without those, postcode capture still works and the agent can follow up manually; lookup shows a clear not-configured status.
- Apply migration `0006_farmer_applications.sql` with `cd apps/api; .\\node_modules\\.bin\\wrangler.cmd d1 migrations apply faaas-prod --remote --force`, then deploy the Worker and Pages project. Use `cd apps/api; npm run build; .\\node_modules\\.bin\\wrangler.cmd deploy` and `cd apps/web; npm run build; .\\node_modules\\.bin\\wrangler.cmd pages deploy dist --project-name faaas-web`.
- GreenScape analysis still depends on valid R2 S3 credentials, a verified saved plot boundary, and an RGB GeoTIFF. Existing missing R2 secrets must be configured before end-to-end analysis uploads work.

## Nationwide farmer applications (2026-12-21)

The farmer application accepts all Nigerian states and FCT, collects multiple preferred languages, and no longer requires an Agent ID. A supplied Agent ID routes the application to that agent; without one, the application is stored unassigned in HQ's farmer application queue. Migration `0007_optional_agent_global_farmer_applications.sql` makes this assignment nullable. The form's Close and Done controls link directly back to `/`.

Production deployment after this update: Pages `674211cb.faaas-web.pages.dev`; Worker version `6f37d445-b456-40a9-9644-70b5e8cb2779`. Migration `0007` applied to `faaas-prod`; web and API builds passed. Production form returned HTTP 200 and Worker `/health` returned `ok: true`.

## Clean production agent application

The public **Apply as Agent** links open `/apply/agent/`, a dedicated application page instead of the legacy prototype dashboard shell. It collects applicant-entered state (all Nigerian states and FCT), LGA, community/work area, contact, availability, languages, ID and guarantor details, agreement acknowledgement, and PIN; fields are not prefilled with demo answers. Applications remain pending HQ review, and HQ assigns territory after approval.

## Production aggregator portal (2026-12-21)

Aggregators sign in at `/aggregator/`. HQ creates an aggregator profile and its sign-in from **HQ → Aggregators**. HQ must provide a unique email and a temporary password of at least 14 characters, then share those credentials privately. The aggregator can reset an account from the HQ aggregator card; resetting invalidates its existing sessions. Aggregators do not self-enroll.

The portal shows the account's offtake demand, delivery progress, deliveries assigned to that aggregator, and payment reconciliation status. The aggregator can confirm receipt or flag a delivery discrepancy with a note. The Worker checks aggregator ownership on every dashboard and delivery update. Payment amounts are shown only when HQ creates a payment record; this portal does not initiate or execute bank transfers.

Migration `0008_aggregator_portal.sql` adds separate aggregator password and session tables. Aggregator passwords are PBKDF2 hashed and only hashed sessions are stored. The aggregator dashboard reads its aggregator, delivery, and matching payment records from the existing D1 `app_records` collections.

Deployment: D1 migration `0008` applied to `faaas-prod`; Worker version `2ef53f41-068a-4698-a6fc-e1b6d0c0318e`; Pages deployment `e803b598.faaas-web.pages.dev`. API and web builds passed. Direct HTTP smoke checks for the Pages route and Worker `/health` could not connect from the deployment environment, so verify the live URLs from a browser or local network before issuing aggregator credentials.
