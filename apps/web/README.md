# FAaaS web

The main Astro site now loads the supplied Meta AI React prototype from `src/components/MetaPrototypeApp.tsx`. The archive's image imports were converted to local Vite asset imports; the original filenames and visual assets are retained under `src/assets/meta-prototype/`.

## Commands

From the repository root:

```powershell
npm ci
npm run dev --workspace faaas-web
npm run typecheck --workspace faaas-web
npm run build --workspace faaas-web
npm run preview --workspace faaas-web
```

For the staging API origin, copy `.env.review-staging.example` to `.env.staging` in this directory and keep `VITE_ENABLE_DEMO_DATA=false`. Build with `npm run build:staging --workspace faaas-web`; the API origin is public configuration, so do not put provider credentials in browser variables.

## Data and backend status

Sample dashboard records are initialized or seeded only when `VITE_ENABLE_DEMO_DATA=true`. The default is false. Failed API calls are not treated as saved onboarding submissions.

The supplied UI expects `POST /actions` (`records.list`, `records.create`, `records.replace`). The review-staging API target is the `faaas-review-staging` Worker. Its endpoint and routes have not been externally verified in this pass, so farmer, agent, and waitlist submissions cannot be claimed as end-to-end working. See [`../../API.md`](../../API.md). The Pages project configuration and live API base still require owner-side verification; do not treat the site as end-to-end verified until routes and their consent, audit, idempotency, and authorization rules are proven.

The source archive has no Sentinel bridge package. GIS/Sentinel/Bigin integration and a real WhatsApp business number are not configured by this frontend change.

The full-app Pages review-staging plan is in [REVIEW-STAGING-PAGES.md](REVIEW-STAGING-PAGES.md). The Phase 0 API example is named .env.phase0-staging.example and must not be used for full-app review staging.
