# Muse Instruction: Deploy and Integrate FAaaS + GreenScape

You are Muse working inside the FAaaS repository in VS Code terminal.
Your task is to implement, deploy, and verify FAaaS on Cloudflare with GreenScape vegetation inference integrated through an API.

Do not ask me to paste secrets in chat. Use local environment variables, Wrangler secrets, and Modal secrets. If a secret is missing, create the placeholder/config, tell me the exact command to set it, and continue with everything else that can be completed.

## Target architecture

FAaaS frontend/dashboard:
- Astro app deployed to Cloudflare Workers Static Assets if supported by the existing repo, otherwise Cloudflare Pages.
- Preserve existing premium/clean/mobile-first UI. Do not redesign unless required for deployment.

FAaaS backend:
- Cloudflare Workers API, preferably Hono + TypeScript if adding a new API.
- D1 for farmers, agents, plots, lots, imagery assets, analysis jobs, plot evidence, webhook events.
- R2 for GeoTIFF imagery, masks, confidence maps, polygons, evidence JSON, uploads.
- Queues for GreenScape analysis jobs, WhatsApp outbound messages, Zoho sync.
- KV only for config/cache, not source-of-truth records.
- Cron Triggers only if existing reminders/reconciliation jobs exist.

GreenScape inference:
- Do NOT try to run realtime GPU inference inside Cloudflare Workers, Workers AI, or Cloudflare Containers.
- Deploy GreenScape as a separate GPU inference service on Modal.
- Cloudflare Worker API calls Modal through HTTPS with a shared bearer API key.
- Analysis is asynchronous: FAaaS creates job -> Queue -> Worker consumer -> Modal GPU endpoint -> evidence saved to D1/R2 -> dashboard/WhatsApp/Zoho updated.

External integrations:
- Meta WhatsApp Cloud API webhook handled by Cloudflare Worker.
- Zoho Bigin sync from Cloudflare Worker/Queue.
- Hugging Face private model repo: Sologid/greenscape-vegetation-segmentation.

## GreenScape model facts to preserve

Model:
- ConvNeXt Small segmentation champion, epoch 6.
- Classes in order: other, tall_vegetation, grassland, cropland, built_up, bare_ground, water.
- Checkpoint SHA256: 0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413.
- Model version string: greenscape-champion-epoch6-tta-bias-v1.
- Default inference: 4-flip TTA for plot clips; allow no-TTA/2-flip option for large tiles.
- Logit bias: other -0.3, tall_vegetation 0.0, grassland -0.1, cropland -0.3, built_up -0.1, bare_ground 0.3, water 0.0.
- Polygon defaults: minimum area tall_vegetation 10 m2, grassland 30 m2, cropland 30 m2, default 10 m2; simplify tolerance 0.4 m.
- Target imagery: RGB GeoTIFF/orthomosaic. Pipeline must read CRS, transform, nodata, band order, GSD/resolution from metadata/request and must not assume Nigeria CRS.
- Outputs: pred_mask GeoTIFF, confidence GeoTIFF, polygons GeoJSON, evidence JSON with class hectares/shares/mean confidence/flags/artifacts/model version/checkpoint hash.

Important validation context:
- Full FLAIR validation mIoU excl. other about 0.7162; tall about 0.7885; grassland about 0.5036; cropland about 0.6959.
- Grassland is weak; product must flag low-confidence grassland/cropland boundaries for agent/HQ review.
- Do not claim Nigeria/Abia accuracy until local labelled validation exists.

## First: audit the repo

Run and report:
- pwd
- git status --short
- find . -maxdepth 3 -type f | sort | head -200
- cat package.json if present
- cat apps/web/package.json, apps/api/package.json if present
- cat wrangler.toml, apps/api/wrangler.toml, apps/web/wrangler.toml if present
- identify current frontend framework, backend framework, database, env vars, deployment target, WhatsApp code, Zoho code, farmer/agent/plot models.

Then decide the smallest safe migration path. Prefer adapting existing code over rewriting.
If the repo is not a monorepo, create this structure only where needed:

apps/web/                  Astro landing/dashboard
apps/api/                  Cloudflare Worker API
apps/api/src/index.ts
apps/api/wrangler.toml
apps/api/migrations/
services/greenscape/       Modal GPU inference service
services/greenscape/modal_app.py
services/greenscape/requirements.txt
docs/deployment.md
.env.example

Do not delete existing working code. Keep Render/old deployment files until Cloudflare staging is verified.

## Cloudflare resources

Create or reuse:
- D1 database: faaas-prod
- R2 bucket: faaas-assets-prod
- Queue: greenscape-analysis
- Dead-letter queue: greenscape-analysis-dlq
- KV namespace binding: CONFIG

Commands:
npx wrangler@latest login
npx wrangler@latest whoami
npx wrangler@latest d1 create faaas-prod
npx wrangler@latest r2 bucket create faaas-assets-prod
npx wrangler@latest queues create greenscape-analysis
npx wrangler@latest queues create greenscape-analysis-dlq
npx wrangler@latest kv namespace create CONFIG

If resources already exist, reuse them and record IDs in wrangler.toml. Do not create duplicates with random names.

## Worker API requirements

Implement or adapt endpoints:

GET /health
- Returns { ok: true, service: "faaas-api", model_version: "..." }

POST /v1/plot-analyses
- Auth required using existing FAaaS auth/session/service token pattern.
- Validate farmer_id, plot_id, agent_id, declared_crop, claimed_area_ha, imagery, plot_geometry.
- Enforce community/LGA/agent scope if existing auth model supports it.
- Support Idempotency-Key header.
- Create analysis_jobs row with status queued.
- Send Queue message with job_id and payload.
- Return 202 { job_id, status: "queued", plot_id, model_version }.

GET /v1/plot-analyses/:job_id
- Return job status and completed evidence if available.

POST /webhooks/whatsapp
- Verify Meta webhook challenge using WHATSAPP_VERIFY_TOKEN.
- Accept inbound WhatsApp events, store webhook_events row, enqueue processing if needed.
- Return 200 quickly.

POST /webhooks/greenscape
- Only needed if Modal calls back instead of Worker waiting for Modal response.
- Verify HMAC or bearer secret.
- Idempotently update job/evidence.

Queue consumer:
- For greenscape-analysis messages, mark job processing.
- Call Modal endpoint POST {GREENSCAPE_API_URL}/v1/plot-analyses with Authorization: Bearer GREENSCAPE_API_KEY.
- On success, save plot_evidence, update job completed, store artifact keys/URLs.
- Create review flags/tasks when evidence flags exist.
- Enqueue WhatsApp summary to responsible agent if phone exists.
- Enqueue Zoho Bigin update if Zoho configured.
- On failure, mark job failed with error summary; rely on Queue retries/DLQ for transient failures.

## D1 schema

Create migrations for at least:
- agents(id, name, phone, community, lga, state, unique_agent_id, created_at, updated_at)
- farmers(id, agent_id, name, phone, community, lga, state, zoho_id, created_at, updated_at)
- plots(id, farmer_id, agent_id, declared_crop, claimed_area_ha, geometry_json, community, lga, state, created_at, updated_at)
- imagery_assets(id, tile_id, r2_key, source, capture_date, crs, gsd_m, bounds_json, checksum, licence, created_at)
- analysis_jobs(id, external_ref, farmer_id, plot_id, agent_id, imagery_asset_id, status, model_version, request_json, error, created_at, updated_at, completed_at)
- plot_evidence(id, job_id, plot_id, farmer_id, analysed_area_ha, claimed_area_ha, area_variance_pct, class_summary_json, flags_json, artifacts_json, created_at)
- lots(id, farmer_id, plot_id, crop, season, quantity_kg, status, evidence_job_id, created_at, updated_at)
- webhook_events(id, source, external_id, payload_json, processed_at, created_at)
- sync_events(id, target, entity_type, entity_id, status, payload_json, error, created_at, updated_at)

Add indexes on farmer_id, plot_id, agent_id, status, created_at.
Store polygons as R2 GeoJSON artifacts; D1 stores summaries and artifact keys. Do not try to fake PostGIS in D1.

## R2 layout

Use:
imagery/{source}/{capture_date}/{tile_id}.tif
outputs/{model_version}/{tile_id}/pred_mask.tif
outputs/{model_version}/{tile_id}/confidence.tif
outputs/{model_version}/{tile_id}/polygons.geojson
evidence/{plot_id}/{job_id}/evidence.json
uploads/farmers/{farmer_id}/...

Large GeoTIFF upload must be direct-to-R2 presigned/multipart if implementing upload UI. Do not proxy large GeoTIFFs through the Worker request body.

## Modal GreenScape service

Create services/greenscape/modal_app.py with:
- Modal App name: greenscape-inference.
- GPU function, preferably L4/A10G/T4-class depending on Modal availability/cost.
- FastAPI ASGI app.
- GET /health.
- POST /v1/plot-analyses.
- Bearer auth using GREENSCAPE_API_KEY from Modal Secret greenscape-secrets.
- Download GeoTIFF from R2 using S3-compatible credentials from Modal Secret, or accept signed_url if provided.
- Download/load model weights from private Hugging Face repo using HF_TOKEN secret, cache in Modal Volume if appropriate.
- Verify checkpoint SHA256 before inference; fail clearly if mismatch.
- Run GeoTIFF pipeline: read raster, validate RGB bands, clip to plot geometry if provided, tile with overlap, model inference, TTA/bias defaults, stitch logits/mask/confidence, polygonize with class-specific minimum areas, compute hectares by class inside plot, flags, artifacts.
- Upload outputs to R2 and return evidence JSON.
- Include model name/version/checkpoint hash in every response.
- Structured errors with error_code and message; never leak secrets.

If the existing GreenScape pipeline code is not in this repo, implement the service interface and a clearly marked pipeline adapter module, then list exactly which files must be copied from Sologid/greenscape-vegetation-segmentation: model.py, polygonize.py, predict.py, config.json, weights/best.pt or HF download logic.

Modal commands:
python3 -m pip install --upgrade modal
modal setup
modal secret create greenscape-secrets GREENSCAPE_API_KEY="..." R2_ACCESS_KEY_ID="..." R2_SECRET_ACCESS_KEY="..." R2_ENDPOINT_URL="https://ACCOUNT_ID.r2.cloudflarestorage.com" R2_BUCKET="faaas-assets-prod" HF_TOKEN="..."
modal deploy services/greenscape/modal_app.py
curl https://REPLACE-MODAL-URL.modal.run/health

Do not print secret values in logs or final report.

## Cloudflare secrets and vars

Worker vars:
MODEL_VERSION=greenscape-champion-epoch6-tta-bias-v1
GREENSCAPE_API_URL=https://REPLACE-MODAL-URL.modal.run

Worker secrets:
GREENSCAPE_API_KEY
WHATSAPP_TOKEN
WHATSAPP_VERIFY_TOKEN
WHATSAPP_PHONE_NUMBER_ID
ZOHO_CLIENT_ID
ZOHO_CLIENT_SECRET
ZOHO_REFRESH_TOKEN
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY

Commands:
cd apps/api
npx wrangler@latest secret put GREENSCAPE_API_KEY
npx wrangler@latest secret put WHATSAPP_TOKEN
npx wrangler@latest secret put WHATSAPP_VERIFY_TOKEN
npx wrangler@latest secret put WHATSAPP_PHONE_NUMBER_ID
npx wrangler@latest secret put ZOHO_CLIENT_ID
npx wrangler@latest secret put ZOHO_CLIENT_SECRET
npx wrangler@latest secret put ZOHO_REFRESH_TOKEN
npx wrangler@latest secret put R2_ACCESS_KEY_ID
npx wrangler@latest secret put R2_SECRET_ACCESS_KEY

Create .env.example with names only, no values.

## Deployment sequence

1. Install dependencies.
2. Run typecheck/lint/tests.
3. Create/reuse Cloudflare resources.
4. Apply D1 migrations to remote staging/prod database:
   cd apps/api && npx wrangler@latest d1 migrations apply faaas-prod --remote
5. Deploy Modal GreenScape service.
6. Test Modal /health.
7. Put Modal URL into apps/api/wrangler.toml GREENSCAPE_API_URL.
8. Set Worker secrets.
9. Deploy Worker API:
   cd apps/api && npm ci && npm run build && npx wrangler@latest deploy
10. Test Worker /health.
11. Deploy Astro web:
    cd apps/web && npm ci && npm run build && npx wrangler@latest deploy
    If Pages project: npx wrangler@latest pages deploy dist --project-name faaas-web
12. Upload test GeoTIFF to R2 if a sample exists.
13. Create test plot analysis job through FAaaS API.
14. Poll job until completed/failed.
15. Verify D1 evidence row and R2 artifacts.
16. Verify dashboard can display evidence summary and polygon artifact link.
17. Verify WhatsApp webhook verification endpoint.
18. Verify Zoho sync is queued or clearly disabled if secrets missing.

Do not cut over production DNS until staging/workers.dev smoke tests pass and I explicitly confirm DNS cutover.

## Test payload

Use a test payload like:
{
  "farmer_id": "FMR-001",
  "plot_id": "PLOT-001",
  "agent_id": "AGT-IKW-014",
  "declared_crop": "cassava",
  "claimed_area_ha": 1.8,
  "imagery": {
    "tile_id": "abia_ikwuano_001",
    "r2_key": "imagery/test/abia_ikwuano_001.tif",
    "capture_date": "2026-12-14",
    "crs": "EPSG:32632",
    "gsd_m": 0.08,
    "band_order": [1,2,3],
    "nodata": 0
  },
  "plot_geometry": {
    "type": "Polygon",
    "coordinates": [[[7.51,5.42],[7.52,5.42],[7.52,5.43],[7.51,5.43],[7.51,5.42]]]
  },
  "plot_geometry_crs": "EPSG:4326"
}

## Acceptance criteria

- FAaaS web loads from Cloudflare URL.
- FAaaS API /health returns ok.
- D1 migrations applied successfully.
- R2 bucket exists and test object upload/read works.
- Queue and DLQ exist and Worker bindings are correct.
- Modal GreenScape /health returns ok and model version.
- Creating a plot analysis returns 202 with job_id.
- Queue consumer calls Modal and updates job to completed or failed with clear error.
- Completed job stores evidence summary in D1 and artifacts in R2.
- Dashboard/API can retrieve completed evidence by job_id and plot_id.
- WhatsApp webhook verification works.
- Zoho sync either works or is safely queued/disabled with clear config error.
- No secrets committed to git.
- README/docs/deployment.md updated with exact deploy, test, logs, rollback commands.

## Logs and rollback

Cloudflare:
cd apps/api && npx wrangler@latest tail
cd apps/api && npx wrangler@latest deployments list
cd apps/api && npx wrangler@latest deployments status
cd apps/api && npx wrangler@latest rollback

Modal:
modal app list
modal app logs greenscape-inference

## Final report format

When done, report:
1. Repo audit summary.
2. Files changed/created.
3. Cloudflare resources created/reused with names/IDs except secrets.
4. Modal app URL and health result.
5. Worker API URL and health result.
6. Web URL.
7. D1 migration result.
8. Test job ID, final status, evidence summary, artifact keys.
9. WhatsApp/Zoho status.
10. Missing secrets/config I must set, with exact commands.
11. Risks/blockers.
12. Exact redeploy and rollback commands.

Start now with repo audit, then implement in small verified steps. Do not stop at a plan unless blocked by missing credentials, missing model files, or destructive production action.
