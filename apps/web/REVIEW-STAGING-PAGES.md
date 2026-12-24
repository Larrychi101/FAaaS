# Review-staging Pages settings plan

No Pages deployment was performed. Configure the existing staging Pages project only after the owner verifies its project settings:

- **Project:** `faaas-web-staging` (Cloudflare Pages project).
- **Environment:** its production environment is the staging environment for this dedicated Pages project. Do not point the production FAaaS project at review-staging.
- **API base:** `https://faaas-review-staging.<workers-dev-account-subdomain>.workers.dev`; replace the placeholder with the account subdomain shown on the review-staging Worker. Verify the hostname belongs to Worker `faaas-review-staging`.
- **Demo data:** `VITE_ENABLE_DEMO_DATA=false` in the project environment variables.
- **Build command:** `npm run build:staging --workspace faaas-web` from repository root.
- **Build output:** `apps/web/dist` (Pages output setting `./dist` from `apps/web`).
- **Branch mapping:** map the dedicated Pages project's production branch to `review-staging`. Pull-request/other branch previews must also keep demo data disabled and use the review-staging Worker only. Verify no production Pages project or branch uses this environment.

The local template is `.env.review-staging.example`; it intentionally contains a Worker account-subdomain placeholder and cannot establish the real deployed host. The former `.env.staging.example` is now `.env.phase0-staging.example` and explicitly marked Phase 0 only.
