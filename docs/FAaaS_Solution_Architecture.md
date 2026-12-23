# FAaaS Solution Architecture

**Status:** Implementation-ready draft for engineering review
**Date:** 22 December 2026
**Pilot:** Ikwuano Rice and Roots, Ikwuano LGA, Abia State (rice and cassava)
**Companion document:** FAaaS Production Requirements

> **Evidence rule used throughout:** `[OBSERVED]` = verified in the prototype as it exists on 22 Dec 2026. `[ASSUMPTION]` = stated in the product brief, not verified in the prototype. `[RECOMMENDATION]` = proposed production design. Nothing in this document claims existing users, partners, integrations, or production results.

---

## 1. Prototype audit: what actually exists

The prototype was built with Meta AI as a single web artifact ("Connect Landing Page to Prototype - Single App") backed by generic JSON record collections, not by a typed backend. There is no server-side authentication, authorization, or business logic. All records live in one shared store; anyone with the app link sees and can change the same data.

### 1.1 Observed record collections (22 Dec 2026)

| Collection | Records | Notes |
|---|---:|---|
| farmers | 9 | 8 seeded demo records (8 Dec) + 1 real application (21 Dec) |
| agents | 1 | 1 application (21 Dec), agent ID `FA-AG-IK-001` |
| tasks | 16 | 15 seeded demo + 1 auto-created (21 Dec) |
| programs | 5 | Includes a duplicated "Fertilizer Subsidy 2026" |
| opportunities | 9 | All `isPublished: false`; seeded demo content |
| farmlands | 2 | Seeded demo polygons (see §1.3) |
| harvests | 5 | Seeded demo; no lot IDs |
| deliveries | 6 | Seeded demo |
| payments | 5 | Includes an exact duplicate payment |
| broadcasts / replies | 2 / 2 | Seeded demo messages |
| visits | 2 | Boolean `photo`/`signed`, GPS as free-text string |
| complaints / verifications / next_season | 1 / 1 / 1 | Seeded demo |
| gis_checks / satellite_checks | 0 / 0 | Collections defined in code, **never populated** |
| settings | 1 | WhatsApp bot number stored as a plain record |

### 1.2 Observed behaviour worth preserving `[OBSERVED]`

- Landing page with role entry points: apply as farmer, apply as agent, join waitlist for non-Ikwuano LGAs.
- Location selection flow: State → LGA → community/ward/village, with conditional messaging ("This program is in Ikwuano only for now") and waitlist CTA shown only when Ikwuano is not selected.
- Farmer application captures: name, phone, state/LGA/clan/autonomous community/ward/village, crop, farm size, land tenure, landlord, input needs, agreement method (verbal/written), agreement read-aloud flag, witness, copy-sent flag, preferred language, assigned agent ID.
- Agent application generates a human-readable agent ID (`FA-AG-IK-001`) and captures community scope, languages, guarantor, mobility.
- On agent approval/join, an HQ task is auto-created ("Welcome + first farmer onboarding", community-scoped).
- WhatsApp is opened via prefilled `wa.me` deep link to the real WhatsApp app. There is **no** WhatsApp Cloud API webhook, no inbound message processing, and no delivery receipts `[OBSERVED]`.
- HQ view is a client-side role toggle. It is not access control `[OBSERVED]`.
- Program/opportunity cards model input programs with farmer steps, agent tasks, eligibility, and counters (sent/yes/verified/delivered/paid).

### 1.3 Conflicting or unsafe prototype behaviour — must not carry into production

1. **No authentication or authorization.** Farmer phone numbers, an agent's government ID number (stored in plaintext), and guarantor details are in a shared store readable by anyone with the link. Production must treat all prototype records as compromised demo data and must not migrate personal data without re-consent.
2. **Name-keyed relationships.** Farmers, harvests, payments, visits, and farmlands reference each other by display name strings (e.g. `"farmer": "Adaeze Okafor"`), not IDs. Renames, duplicates, and same-name farmers silently corrupt traceability.
3. **Demo data presented as operational data.** Seeded records include crops outside the pilot (yam, maize, vegetables), communities outside Ikwuano (Umudim, Obowo, Isiala), a program attributed to the "Federal Ministry of Agriculture" with `partnerVerified: true`, and counters (sent 24, yes 14, paid 8) with no underlying events. None of this may be quoted as traction, partnership, or results.
4. **Invalid geometry.** A seeded farmland polygon spans roughly 3.8 km × 4.9 km yet claims `areaHa: 1.5`. Area/perimeter are stored values, not computed from the polygon. Production must compute area server-side from validated geometry and reject self-intersecting or implausible polygons.
5. **Duplicate financial records.** Two identical payment records (same farmer, weight, total) exist with no idempotency key, no lot reference, and `datePaid: "Today"`. Harvest price is per bag; payment price is per kg; nothing reconciles them.
6. **Free-text time and place.** Dates/times are strings ("Today", "Just joined", "9 Dec at 3:34 pm"); GPS is a string (`"5.123, 7.456"`, apparently placeholder); phone numbers lack country code; one guarantor phone field contains a name. All require typed, validated fields.
7. **Agreement without evidence.** Consent is booleans (`readAloud`, `copySent`, `signed`) with no agreement version, text hash, timestamp, language version, or signature artifact. This is not defensible consent.
8. **Location data unverified.** One agent record pairs autonomous community "Awomukwu" with clan "Oloko" and ward "Oloko I". Whether that combination is valid must be checked against official Abia State location data before it becomes a scoping rule; the prototype does not enforce a canonical hierarchy.
9. **GIS/GreenScape not present.** `gis_checks` and `satellite_checks` are empty. There is no imagery upload, no model call, no polygon evidence pipeline in the prototype. GreenScape integration is entirely new work `[OBSERVED]`.
10. **Opportunities unpublished but present.** All 9 opportunity records are drafts; production needs an explicit publish workflow with source attribution and expiry, or these become stale promises to farmers.

---

## 2. System context

```mermaid
flowchart LR
  Farmer[Farmer<br/>WhatsApp + agent-assisted]
  Agent[Field Agent<br/>mobile web + WhatsApp]
  HQ[HQ Operations<br/>web dashboard]
  Agg[Aggregator / Buyer<br/>web + API]
  Gov[Government stakeholder<br/>read-only reports]
  FA[FAaaS Platform<br/>Cloudflare]
  WA[WhatsApp Cloud API]
  GS[GreenScape GPU service<br/>Modal]
  HF[Hugging Face<br/>private model repo]
  ZB[Zoho Bigin CRM]
  Pay[Payment provider<br/>TBD - see open questions]

  Farmer -->|consent, replies| WA --> FA
  Agent --> FA
  HQ --> FA
  Agg --> FA
  Gov --> FA
  FA -->|analysis jobs| GS
  GS -->|pulls pinned checkpoint| HF
  FA -->|queued sync| ZB
  FA -->|payout instruction| Pay
```

Trust boundaries: (a) public internet → Worker API; (b) Worker → Modal (signed service-to-service); (c) Worker → Zoho/WhatsApp/payment provider (outbound, queued); (d) role boundary inside the API — every query is scoped by the authenticated principal, never by client-supplied role flags.

## 3. Component architecture `[RECOMMENDATION]`

```mermaid
flowchart TB
  subgraph CF[Cloudflare]
    Pages[Astro web app<br/>Pages / Workers Static Assets]
    API[Worker API<br/>TypeScript + Hono]
    D1[(D1<br/>structured records + audit)]
    R2[(R2<br/>imagery, polygons, evidence)]
    Q1[Queue: analysis-jobs]
    Q2[Queue: integration-jobs]
    DLQ[Dead-letter queues]
  end
  Modal[Modal GPU service<br/>GreenScape inference]
  Pages -->|HTTPS JSON| API
  API --> D1
  API --> R2
  API --> Q1 --> Modal
  Modal -->|signed callback| API
  API --> Q2
  Q1 -.-> DLQ
  Q2 -.-> DLQ
```

| Component | Responsibility | Must never |
|---|---|---|
| Astro web app | Landing, applications, agent/HQ/aggregator UI; preserve prototype routes and premium mobile-first design | Hold secrets; enforce authorization client-side; call Modal/Zoho directly |
| Worker API (Hono) | AuthN/AuthZ, validation, state machines, audit writes, signed R2 URLs, webhook verification, queue producers/consumers | Run GPU inference; trust client role/community claims |
| D1 | System of record: identities, applications, plots, jobs, evidence summaries, lots, payments, audit, integration events | Store image blobs or model weights |
| R2 | Imagery tiles, orthomosaics, polygons (GeoJSON), evidence packs, agreement artifacts; private buckets only | Be publicly listable; serve via unsigned URLs |
| Queues | Decouple GreenScape analysis and outbound integrations; retries + DLQ | Be the system of record (job state lives in D1) |
| Modal service | Load pinned checkpoint, run segmentation, return class polygons + confidence summary | Decide verification status; access D1 directly; retain farmer PII |
| WhatsApp Cloud API | Inbound farmer/agent messages, template notifications | Be treated as identity proof beyond phone possession |
| Zoho Bigin | CRM mirror of consented contacts/pipeline | Be source of truth for consent, plots, or payments |

## 4. Identity, roles, and scoping

- **Principals:** `farmer`, `agent`, `hq_ops`, `hq_admin`, `aggregator`, `gov_viewer`, `service` (Modal callback, queue consumers).
- **Authentication `[RECOMMENDATION]`:** HQ/aggregator: email + passwordless magic link or OIDC, MFA for `hq_admin`. Agents: phone OTP (WhatsApp or SMS) bound to agent ID; session ≤ 12 h, refresh rotation. Farmers: no password account in pilot; identity = verified phone + farmer ID, interactions via agent or WhatsApp; any farmer web view uses single-use signed link.
- **Authorization:** server-side policy check on every route: role + scope. Agent scope = assigned communities; agent sees only own farmers/plots/tasks. Aggregator sees only lots offered/assigned to them, with farmer name/phone masked until handoff acceptance. Gov viewer sees aggregates only, no PII, no exact plot coordinates (see Requirements §3).
- **IDs:** ULIDs internally; human IDs for display (`FA-AG-IK-001`, farmer `FA-FM-IK-0001`, lot `FA-LOT-2026-000123`). Human IDs are labels, never foreign keys.

## 5. End-to-end flows

Each flow is a server-side state machine; illegal transitions return `409` and write an audit event.

1. **Agent onboarding:** application → HQ review (identity, community scope, guarantor check) → approve → agent ID issued, OTP enrolment → clean state (no demo data) → auto-created starter tasks scoped to community. Reject/waitlist paths notify via WhatsApp template.
2. **Farmer onboarding:** application (self, agent-assisted, or WhatsApp) → duplicate check (phone + name + community) → consent capture (§7) → assigned to agent by community/agent ID → HQ review queue → approved farmer record. Non-Ikwuano applicants → waitlist with LGA, notified on expansion; no plot/payment features.
3. **HQ review:** single queue for applications, plot verifications, evidence reviews, complaints; every decision requires reason code; bulk actions prohibited for approvals involving consent or payments.
4. **Task assignment:** HQ or rules engine creates tasks (type, farmer/plot, due date, community); agent accepts/completes with evidence (photo, GPS, note); overdue escalation to HQ; completion never auto-approves the underlying verification.
5. **Plot boundary verification:** agent walks boundary capturing GPS points (accuracy recorded per point) or uploads existing polygon → server validates geometry, computes area/perimeter, checks overlap against existing plots → HQ review if overlap > threshold, area mismatch vs claimed > 25%, or GPS accuracy poor → status `verified` / `needs_rewalk` / `rejected`. Verification asserts "boundary recorded and reviewed", **not** ownership.
6. **Imagery upload:** agent/HQ uploads drone orthomosaic tiles or GeoTIFF + JSON georeferencing sidecar → presigned R2 multipart upload → checksum verified → imagery record linked to plot + capture date + source. Satellite imagery, if added later, enters through the same record type with source labelled.
7. **GreenScape analysis:** HQ/agent requests analysis → D1 job `queued` → queue message → Modal pulls imagery via signed URL, runs pinned model, returns polygons + per-class area + confidence summary via signed callback → evidence record `pending_review`. Idempotent on `job_id`; duplicate callbacks are no-ops.
8. **Evidence review:** auto-accept only if confidence policy passes (§8); otherwise agent ground-truth task and/or HQ review → evidence `accepted` / `accepted_with_corrections` / `rejected`. Corrections are stored as a new polygon version, never edited in place.
9. **Harvest-lot creation:** farmer/agent declares harvest against a verified plot + crop + season → lot created with estimated quantity → agent confirms bags/weight at collection → lot `ready`. A lot must trace to exactly one plot and one farmer; mixed lots require explicit aggregator-side merge records preserving source lots.
10. **Aggregator handoff:** HQ offers lot → aggregator accepts (price terms recorded) → collection confirmed with weight, grade, photos → custody transfer event signed by both parties (OTP or in-app confirm).
11. **Delivery:** delivery record from collection point to aggregator facility; status events with timestamps and actor; discrepancies (weight loss > tolerance) open a complaint automatically.
12. **Payment:** payable computed from accepted weight × agreed price − disclosed fees → payout instruction to payment provider (provider TBD) → provider webhook confirms → farmer notified via WhatsApp with breakdown. FAaaS fee and agent share are explicit line items, configured per program, never hard-coded percentages from demo data.

## 6. API and event contracts

- **Style:** REST JSON under `/v1`, OpenAPI spec in repo; errors as RFC 9457 problem+json with stable `code` values.
- **Auth:** `Authorization: Bearer <session JWT>` (short-lived, audience-bound); service callbacks use HMAC-SHA256 signature + timestamp (5-min window) over raw body.
- **Idempotency:** all POSTs that create records or move money require `Idempotency-Key` header; server stores key + request hash + response for 24 h (payments: permanently). Same key + different body → `422`.
- **Concurrency:** mutable records carry `version`; updates require `If-Match`; conflict → `409`.
- **Pagination:** cursor-based; max page 100. **Filtering:** scope filters are derived from principal, not query params.
- **Webhooks inbound (WhatsApp, payment):** verify provider signature before parsing; store raw event in `integration_events` first, process async via queue; return `200` fast; dedupe on provider event ID.
- **Retries:** queue consumers retry with exponential backoff (max 5), then DLQ + HQ alert + integration status `failed` visible in dashboard with replay button (replay is audited).
- **Outbound events:** domain events (`farmer.approved`, `plot.verified`, `evidence.accepted`, `lot.ready`, `payment.confirmed`, …) written to `outbox` table in same D1 transaction as state change; dispatcher publishes to integration queue. This guarantees Zoho/WhatsApp sync never diverges silently from D1.

### Queue message shapes

```jsonc
// analysis-jobs
{ "job_id": "ulid", "plot_id": "ulid", "imagery_id": "ulid",
  "model_version": "greenscape-champion-epoch6-tta-bias-v1",
  "callback_url": "https://api…/v1/internal/analysis-callback",
  "requested_by": "ulid", "requested_at": "ISO-8601" }

// integration-jobs
{ "event_id": "ulid", "type": "zoho.farmer.upsert | whatsapp.template.send | payment.payout",
  "entity_id": "ulid", "payload_ref": "d1:outbox/<id>", "attempt": 0 }
```

Payloads carry IDs and references, not PII dumps; consumers re-read D1 under service scope.

## 7. Consent model

Consent is a record, not a boolean: `consents(id, farmer_id, purpose, agreement_version, agreement_text_hash, language, method[verbal|written|thumbprint|whatsapp], read_aloud_by, witness_name, captured_at, captured_by_agent_id, artifact_r2_key, revoked_at)`. Purposes are separate: program participation, plot mapping + imagery analysis, WhatsApp messaging, CRM sync, data sharing with named aggregator/government program. Revocation stops future processing for that purpose and queues downstream deletion/suppression (Zoho) with audit trail. Agreement text is versioned in-repo; the hash stored must match a published version.

## 8. GreenScape evidence and human-in-the-loop

**Pinned model facts `[ASSUMPTION — from brief, preserve verbatim]`:**
- Model version: `greenscape-champion-epoch6-tta-bias-v1`
- Checkpoint SHA256: `0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413`
- Classes, in order: `other, tall_vegetation, grassland, cropland, built_up, bare_ground, water`
- Source: private Hugging Face repo `Sologid/greenscape-vegetation-segmentation`; Modal service verifies checkpoint hash at cold start and refuses to serve on mismatch.
- Grassland is a weaker class; uncertain grassland/cropland boundaries are flagged for agent + HQ review.
- No claim of Nigeria/Abia accuracy without labelled local validation. Evidence does not establish land ownership, replace cadastral survey, or predict exact yield. These disclaimers appear in UI wherever evidence is shown or exported.

**Review policy `[RECOMMENDATION]`:** evidence auto-accepts only when mean class confidence ≥ threshold (initial 0.75, tunable per class) **and** grassland+cropland boundary uncertainty below threshold **and** analysed area covers ≥ 95% of plot. Otherwise: agent ground-truth task (photo points at flagged boundary) → HQ decision. Every threshold change is versioned and applied prospectively; past evidence keeps the policy version it was judged under. Reviewer UI shows imagery, class overlay, per-class hectares, confidence, and the farmer's claimed crop — and requires a reason code.

## 9. Data model (D1) and storage (R2)

Core entities (all with `id ULID, created_at, updated_at, version`; soft-delete only where legally required, otherwise status fields):

`users, agents, farmers, farmer_applications, agent_applications, waitlist_entries, locations (state/lga/clan/community/ward/village canonical), consents, plots, plot_boundary_versions, imagery, analysis_jobs, evidence, evidence_reviews, tasks, programs, program_enrolments, harvest_lots, lot_events, deliveries, payments, payment_line_items, complaints, broadcasts, messages, audit_events, integration_events, outbox, idempotency_keys`

Key relationships: farmer 1—n plots; plot 1—n boundary versions (one `current`); plot 1—n imagery 1—n analysis_jobs 1—1 evidence; harvest_lot n—1 plot, n—1 farmer; payment 1—n line items, n—1 lot; every state-changing table writes `audit_events(actor, action, entity, before_hash, after_hash, reason, ip, at)`.

**Migrations:** numbered SQL migrations in repo, applied via Wrangler; expand-contract pattern (add nullable → backfill → constrain) so deploys are rollback-safe. Seed data only in dev/staging, clearly namespaced; production starts empty.

**R2 key layout (private buckets, signed URLs ≤ 15 min):**
```
imagery/{plot_id}/{imagery_id}/tile-{z}-{x}-{y}.png | source.tif | georef.json
evidence/{evidence_id}/polygons.geojson | overlay.png | summary.json
agreements/{farmer_id}/{consent_id}.pdf|jpg|mp3
uploads/{user_id}/{upload_id}/… (quarantine until scanned/validated)
exports/{request_id}/… (auto-expire 7 days)
```
Access rule: API authorizes principal against entity scope before signing; R2 keys are never guessable IDs alone (ULID + scope check). Uploads: type/size validation, image re-encode, malware scan hook before promotion from quarantine.

## 10. Failure handling, backup, rollback

- **Partial failure:** D1 is source of truth; queue/Modal/Zoho/WhatsApp failures surface as job/integration statuses, never as silent data loss. Analysis job stuck > 30 min → alert + safe requeue (idempotent).
- **Backup:** D1 daily export to R2 (separate bucket, versioning on) + point-in-time restore rehearsal quarterly; R2 versioning for evidence/agreements. Restore runbook tested in staging before pilot launch.
- **Rollback:** Pages/Worker deploys are versioned; rollback = redeploy previous version; migrations expand-contract so old code runs on new schema. Model rollback = pin previous `model_version` in config; evidence records retain the version that produced them.
- **Audit:** append-only `audit_events`; HQ admin cannot edit/delete; exports of audit log are themselves audited.

## 11. What is reused vs new

| Reuse from prototype | New build |
|---|---|
| Landing structure, role routes, location-selection UX, application form fields, program card model, premium mobile-first visual language | AuthN/AuthZ, D1 schema + migrations, Worker API, consent records, geometry validation, imagery/R2 pipeline, Modal GreenScape service, queues/DLQ, WhatsApp Cloud API, Zoho sync, payments, audit, monitoring |
| Agent ID format, auto-task concept, waitlist concept | Canonical location dataset, duplicate detection, overlap checks, evidence review UI, lot traceability chain |

Prototype code itself is not production source; treat it as a clickable specification. Personal data in it must not be migrated (see §1.3.1); the two real applications (farmer + agent, 21 Dec) should be re-entered only with fresh consent.
