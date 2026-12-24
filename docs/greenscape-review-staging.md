# GreenScape review staging gate

This branch is staging-only. It has no production deploy instruction and uses a separate staging Worker, D1 database, R2 bucket, KV namespace, queues, and Modal endpoint. Fill the `REQUIRES_*` placeholders only in a private staging environment.

The legacy public prototype can show illustrative sample records when `VITE_ENABLE_DEMO_DATA=true`; it must never write those rows through the API. `reloadRecords` now replaces each local collection with the API result (including an empty result), and sample records remain local-only. Staging sets `VITE_ENABLE_DEMO_DATA=false`. Public sample cards and prototype dashboards carry explicit demo/illustrative labels; live GreenScape reviews remain under the authenticated `/hq` and `/agent` routes.

## Modal contract and rollout

The Worker sends `job_id`, `plot_id`, `farmer_id`, `model_version`, `preprocessing_version`, and `imagery.sha256` in the metadata envelope. Modal returns those identities at the response root and under `evidence`, alongside `model_name`, `model_version`, `checkpoint_sha256`, evidence metrics, class summary, flags, and artifact keys.

Deploy order for staging:

1. Deploy the changed `services/greenscape/modal_app.py` to an isolated staging Modal app and point its artifact uploader at the staging Worker endpoint or staging R2 bucket.
2. Call its health endpoint and run one synthetic staging fixture. Confirm the echoed job, plot, farmer, image hash, model, checkpoint, preprocessing version, and artifact prefix.
3. Apply migrations to an empty staging D1 database, configure staging-only Worker secrets/bindings, and deploy the Worker.
4. Run the SR-9 local gate, the API review/security tests, and manual HQ/agent QA against synthetic records.

There is no compatibility window that accepts a response without identity echoes: those fields cannot be authenticated from the old response. A valid old-format response is quarantined with `farmer_id_mismatch` (the first missing echo checked); it creates no evidence or review item. Keep the staging Worker queue paused until the new Modal contract is live and verified. Production Modal and Worker are unchanged by this branch.

## Migration and rollback

Migration `0010_greenscape_review.sql` is additive apart from status normalization. It adds columns, tables, indexes, and a deterministic unique index. It maps `processing` to `running`; legacy `reviewed` to `accepted` and `follow_up` to `sent_back_to_agent` in `legacy_review_state`. Since legacy evidence has no trusted checkpoint SHA after this migration, those jobs are quarantined and their review state is `not_ready`; no legacy acceptance becomes a trusted decision. Other completed rows without trusted image/checkpoint metadata are also quarantined.

Do not attempt a destructive down migration after staging data is written. To back out a staging deployment, pause/disable the GreenScape queue, roll the Worker to the previous build, leave the additive schema in place, and keep the new Modal endpoint isolated. If staging must be reset, export any synthetic QA notes first, then delete and recreate only the named staging D1/R2/queue resources. A forward migration is required to repair or transform any schema after 0010.

## Local commands

From the repository root:

```powershell
npm.cmd run test:unit
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test:sr9 --workspace faaas-api
```

The SR-9 script runs from `apps/api`, uses `wrangler.phase0.dev.jsonc`, and applies only `migrations/phase0`. It creates temporary local persistence under the OS temp directory and does not contact a remote D1 database. For the GreenScape schema, from `apps/api`, the command used was:

The user reports that `npm.cmd run test:sr9 --workspace faaas-api` passed locally with 7 Phase 0 API checks. Record this as a **local Phase 0 SR-9 pass only**. It does not verify staging, GreenScape routes, or the review migration.

```powershell
node node_modules/wrangler/bin/wrangler.js d1 migrations apply faaas-review-staging --local --config wrangler.review-staging.jsonc --persist-to .tmp-review-d1 --force
```

It applied migrations 0001–0010 successfully to a new local D1 database; the temporary `.tmp-review-d1` store was then removed. The staging config has placeholder resource IDs and cannot be used against remote D1 as-is. Never add `--remote` for this branch’s local review test.
