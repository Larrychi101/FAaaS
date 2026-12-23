# FAaaS Production Requirements

**Status:** Implementation-ready draft for engineering review
**Date:** 22 December 2026
**Pilot:** Ikwuano Rice and Roots, Ikwuano LGA, Abia State (rice and cassava)
**Companion document:** FAaaS Solution Architecture

> Requirement IDs are stable for ticketing and test traceability. `[OBSERVED]` marks prototype facts; everything else is a requirement or an explicitly flagged open question. No real secret values appear in this document, and none should ever be pasted into tickets, chats, or code.

---

## 1. Functional requirements by role

### 1.1 Farmer (FR-F)
- FR-F1: Apply via web, agent assistance, or WhatsApp; application works on low-end Android, 3G, and resumes after interruption.
- FR-F2: Choose language (English, Igbo, Pidgin at minimum `[OBSERVED]` as prototype options); all consent and payment messages honour it.
- FR-F3: Receive agreement copy (WhatsApp or paper via agent) with version reference before approval.
- FR-F4: Receive WhatsApp notifications for: application decision, visit scheduling, input/program eligibility, harvest collection, payment breakdown.
- FR-F5: Raise a complaint via agent or WhatsApp; receive a reference number and resolution notice.
- FR-F6: Revoke consent per purpose via agent/HQ; revocation confirmed by message.
- FR-F7: Non-Ikwuano applicants join waitlist by LGA and are notified when their LGA opens; waitlist data is not used for marketing without separate consent.

### 1.2 Field agent (FR-A)
- FR-A1: OTP login bound to agent ID; sees only own community scope, own farmers, own tasks. Clean state on first login — no demo data `[OBSERVED]` as product intent.
- FR-A2: Onboard farmer end-to-end offline-tolerant: form queues locally and syncs; duplicate warning before submit.
- FR-A3: Capture plot boundary by walking GPS points with per-point accuracy; app warns on poor accuracy, self-intersection, or area implausible vs claimed size.
- FR-A4: Upload farm/visit photos with GPS + timestamp metadata; boolean "photo taken" flags from the prototype are not acceptable evidence.
- FR-A5: Complete tasks with evidence; cannot approve own verifications.
- FR-A6: Record harvest declaration and collection weight/bags; cannot edit after aggregator acceptance except via HQ correction flow.
- FR-A7: Ground-truth flagged GreenScape boundaries via guided photo points.

### 1.3 HQ operations (FR-H)
- FR-H1: Review queues: applications, plots, evidence, complaints, payments; each decision needs reason code; full audit trail.
- FR-H2: Manage canonical location data (state/LGA/clan/community/ward/village) from official Abia State source; changes versioned.
- FR-H3: Create programs/opportunities with source, eligibility, expiry, publish/unpublish workflow; unpublished content never visible to farmers/agents. Partner names display only with documented partner confirmation — prototype demo attributions must not be reused.
- FR-H4: Assign/reassign agents and tasks; reassignments preserve history.
- FR-H5: Integration dashboard: WhatsApp, Zoho, Modal, payment statuses, DLQ depth, replay with audit.
- FR-H6: Reports: pilot funnel (applied → consented → plot verified → evidence accepted → lot → delivered → paid), by clan/community/crop, exportable CSV with PII redaction options.

### 1.4 Aggregator / buyer (FR-G)
- FR-G1: View offered lots (crop, quantity estimate, community-level location, evidence summary) without farmer phone/exact coordinates.
- FR-G2: Accept lot with price terms; acceptance is binding record with timestamp and terms hash.
- FR-G3: Confirm collection weight/grade; discrepancy vs declared opens complaint automatically.
- FR-G4: Traceability view per lot: plot verification status, evidence summary with model version + disclaimers, custody events. No ownership/yield claims.

### 1.5 Government stakeholder (FR-V)
- FR-V1: Read-only aggregate dashboards (counts, hectares by class, lots, payments totals) by LGA/clan; no farmer PII, no exact plot geometry by default.
- FR-V2: Any data-sharing beyond aggregates requires a written agreement recorded in-system and consent-purpose coverage.

## 2. Workflow requirements

- WR-1: Every workflow in Architecture §5 is an explicit state machine with named states, allowed transitions, and actor per transition; UI and API enforce the same machine.
- WR-2: Pilot scope lock: only Ikwuano LGA, rice and cassava, are activatable in production config; other LGAs/crops exist as waitlist/config only until HQ enables them post-pilot.
- WR-3: A farmer cannot reach `approved` without consent record; a plot cannot reach `verified` without validated geometry + review; a lot cannot be created against an unverified plot; payment cannot be instructed without accepted delivery weight.
- WR-4: Corrections are new versions/events, never silent edits, for: boundaries, evidence polygons, weights, prices, payments.

## 3. Security and privacy requirements

- SR-1: **Data protection:** design for Nigeria Data Protection Act 2023 compliance: lawful basis per purpose, data minimisation, retention schedule, farmer rights (access, correction, deletion subject to legal/financial retention), breach notification procedure. DPO/privacy owner named before pilot launch (open question OQ-6).
- SR-2: **PII handling:** government ID numbers, if collected at all, are encrypted at rest (envelope encryption), masked in UI, access-logged, and never stored in plaintext as in the prototype `[OBSERVED]` flaw. Justify collection or drop the field.
- SR-3: **Sessions:** short-lived access tokens (≤ 15 min) + rotating refresh; agent session ≤ 12 h; HQ admin MFA; device/session revocation by HQ; idle timeout on HQ dashboard.
- SR-4: **Access logging:** every read of farmer PII, plot geometry, or payment data by HQ/aggregator/gov roles is logged (actor, entity, purpose where applicable); logs reviewed weekly during pilot.
- SR-5: **Secrets:** all credentials in Cloudflare/Modal secret stores per environment; never in code, docs, or chat; rotation procedure documented; least-privilege API tokens (separate tokens for deploy, D1, R2, queues).
- SR-6: **Transport/app:** HTTPS everywhere, HSTS, strict CSP on web app, input validation + output encoding, rate limiting on auth/OTP/webhooks, OTP attempt caps and lockout.
- SR-7: **Webhooks:** signature verification (WhatsApp `X-Hub-Signature-256`, payment provider equivalent, Modal HMAC) before processing; replay window enforced.
- SR-8: **Files:** private R2, signed URLs ≤ 15 min, upload quarantine + type validation + re-encode; EXIF location stripped from farmer-facing shares but retained in evidence originals under access control.
- SR-9: **Role scoping tests:** automated tests prove agent A cannot read agent B's farmers, aggregator cannot see unassigned lots or farmer phones pre-acceptance, gov role cannot fetch PII/geometry. These tests gate every release.
- SR-10: **Prototype data:** production starts empty; prototype personal data is not migrated; demo records are never presented as real in any environment labelled production or staging-for-partners.

## 4. Operational requirements

- OR-1: **Availability target (pilot):** API 99.5% monthly; WhatsApp webhook ingestion must not lose events during deploys (store-first, process async).
- OR-2: **Performance:** p95 API read < 500 ms, write < 1 s (excluding uploads/inference); landing LCP < 2.5 s on 4G mid-range Android; agent task list usable offline-cached.
- OR-3: **Monitoring:** structured logs with request/job IDs; dashboards for API errors, queue depth/age, DLQ, Modal latency/failures, webhook failures, payment reconciliation breaks; alerts to on-call channel for DLQ > 0, payment webhook failure, analysis job stuck > 30 min, auth failure spikes.
- OR-4: **Queue operations:** DLQ inspection + audited replay UI; poison-message quarantine; consumer idempotency verified by tests.
- OR-5: **Incident response:** severity levels, on-call rota, status communication template for agents (WhatsApp broadcast), post-incident review within 5 working days; data-breach playbook aligned to NDPA timelines.
- OR-6: **Backups/recovery:** daily D1 export to versioned R2 bucket in separate account/project where feasible; RPO 24 h pilot (target 1 h post-pilot), RTO 4 h; restore rehearsed in staging before launch and quarterly.
- OR-7: **Reconciliation:** daily job reconciles lots ↔ deliveries ↔ payments ↔ provider statements; breaks block further payouts for affected lots until HQ clears.

## 5. Environments and release gates

| Env | Purpose | Data | Gate to promote |
|---|---|---|---|
| dev | Engineering | Synthetic seed only | CI green: typecheck, lint, unit + contract tests |
| staging | Partner/HQ rehearsal, restore drills | Synthetic, realistic volume | E2E suite on all §6 flows; role-scoping tests (SR-9); migration dry-run; rollback rehearsed |
| production | Ikwuano pilot | Real, consented only | Staging gate + privacy review sign-off + secrets audit + backup verified + on-call named + agreement text version approved |

- ER-1: Infrastructure as code (Wrangler config in repo); no manual dashboard changes in production.
- ER-2: Feature flags for pilot scope (LGA/crop activation), evidence auto-accept thresholds, and each integration (WhatsApp outbound, Zoho sync, payments) so any one can be disabled without deploy.
- ER-3: Model changes are releases: new `model_version` + checkpoint hash recorded, staging evaluation on labelled set, HQ approval; old evidence remains attributable to its version.

## 6. Acceptance criteria and verification plan

Each criterion is testable; "done" requires the named evidence.

| Flow | Acceptance criteria (examples, expand in test plan) | Verification |
|---|---|---|
| Agent onboarding | Approved agent logs in via OTP, sees empty scope + starter tasks, cannot see other communities | E2E + SR-9 tests |
| Farmer onboarding | No approval without consent record with version+hash; duplicate phone warns; non-Ikwuano → waitlist only | E2E + DB constraint tests |
| Plot verification | Self-intersecting polygon rejected; area computed server-side; overlap > 5% routes to HQ; prototype demo polygon (area mismatch) would be flagged | Geometry unit tests + E2E |
| Imagery + analysis | Upload checksum verified; job idempotent (duplicate callback no-op); Modal refuses wrong checkpoint hash; evidence shows model version + disclaimers | Contract tests with Modal stub + staging run |
| Evidence review | Low-confidence / grassland-cropland uncertainty forces human review; corrections create new version | Policy unit tests + E2E |
| Harvest lot → handoff | Lot requires verified plot; aggregator sees no phone pre-acceptance; custody events immutable | E2E + SR-9 |
| Delivery + payment | Payable = accepted weight × price − disclosed fees; duplicate payout instruction with same idempotency key pays once; webhook failure alerts + reconciles | Payment sandbox E2E + reconciliation test |
| Integrations | Zoho/WhatsApp failure lands in DLQ, visible in dashboard, replay succeeds without duplicates | Failure-injection test in staging |
| Privacy | Consent revocation stops WhatsApp + queues Zoho suppression; PII reads appear in access log | E2E + log assertion |
| Recovery | Restore staging from production-shaped backup within RTO; rollback deploy with pending migration succeeds | Timed drill, recorded |

## 7. Phased implementation plan

- **Phase 0 — Foundations (new):** repo, CI, Cloudflare environments, D1 schema + migrations, auth + role scoping, audit/outbox, canonical location dataset import. *Exit:* SR-9 tests green in staging.
- **Phase 1 — Onboarding core (reuse UX, new backend):** landing + farmer/agent applications + waitlist + consent + HQ review + tasks. *Exit:* pilot cohort can be onboarded with defensible consent; no demo data.
- **Phase 2 — Plot + evidence (new):** boundary capture/validation, imagery upload to R2, Modal GreenScape service with pinned checkpoint, evidence review workflow. *Exit:* end-to-end evidence on real Ikwuano plots with human review; no accuracy claims beyond labelled validation.
- **Phase 3 — Traceability + money (new):** harvest lots, aggregator handoff, delivery, payment provider integration + reconciliation. *Exit:* one real lot traced plot → paid, reconciled.
- **Phase 4 — Integrations + scale prep:** WhatsApp Cloud API two-way, Zoho Bigin sync, gov aggregate reporting, expansion config for next LGA. *Exit:* DLQ/replay proven; expansion is config, not code.

Revenue-path note `[RECOMMENDATION]`: Phases 1–2 create the trust asset (consented farmers, verified plots, reviewed evidence); Phase 3 monetises it (aggregator traceability/transaction fees); Phase 4 sells it repeatedly (program delivery for government/NGO, evidence reporting). Do not sell Phase 4 promises before Phase 2 evidence exists.

## 8. Open questions and dependencies

- OQ-1: Payment provider and payout rails (bank transfer, mobile money, agent cash-out?) and who holds funds/licensing. Blocks Phase 3.
- OQ-2: WhatsApp Cloud API number, Meta business verification, template approvals (Igbo/Pidgin templates), and per-message budget.
- OQ-3: Zoho Bigin edition, API limits, field mapping, and which consent purpose covers CRM sync.
- OQ-4: Official Abia State location dataset source + licence; resolution of clan/community/ward hierarchy conflicts (e.g. Awomukwu/Oloko pairing `[OBSERVED]`).
- OQ-5: Imagery source for pilot: drone operator, flight permissions, orthomosaic specs, cost per hectare; or satellite provider + resolution/licence.
- OQ-6: Privacy owner/DPO, agreement text legal review (GAaaS–farmer agreement), fee disclosure wording.
- OQ-7: Aggregator identity/terms for pilot offtake; price-setting mechanism; grade standards for rice/cassava.
- OQ-8: BLE device role `[ASSUMPTION from prior product context]`: what it measures, how it pairs, whether Phase 1–2 scope includes it or it is deferred. Not present in prototype data.
- OQ-9: Labelled local validation set for GreenScape (who labels, how many plots, inter-rater process) before any accuracy statement.
- OQ-10: HQ staffing for review queues at pilot volume; SLA for application/evidence decisions.

**Credentials/configuration needed (names only, never values here):** Cloudflare account + API tokens per env; Modal workspace + service token; Hugging Face read token for private model repo (Modal-side only); WhatsApp Cloud API app secret + access token + verify token; Zoho Bigin OAuth client; payment provider keys (when chosen); domain + DNS; error-tracking DSN.

## 9. Decisions needing product-owner input before build

1. Farmer identity: phone-only vs optional farmer login in pilot.
2. ID number collection: justify + encrypt, or drop.
3. Evidence auto-accept thresholds and who can change them.
4. Fee model: FAaaS %, agent share, who pays (farmer vs aggregator) and disclosure text. Prototype demo split (5% FAaaS, 0% agent) is **not** an approved model `[OBSERVED]`.
5. Data-sharing defaults for government reporting (aggregate granularity).
6. Retention periods for imagery, messages, and rejected applications.
