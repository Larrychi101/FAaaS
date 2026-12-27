# FAaaS BOA payment adapter boundary

The FAC payment workspace records expected payments, submitted instructions, provider or bank references, settlement evidence, and reconciliation decisions. It does not initiate a bank transfer and does not assume that BOA supports an undocumented API.

## Available locally

- Manual payment records start as `expected` or `submitted` and use an idempotency key.
- CSV import accepts up to 100 rows per request. Payment references are unique per FAC, so re-import does not create duplicate rows.
- A payment cannot move to `paid`, `partially_paid`, or `reconciled` without a provider reference, bank reference, or evidence reference.
- `reconciled` also requires an explicit matched reconciliation status.
- Farmer payment readiness stores account status, matched-name and confirmed-phone flags, verification state, an issue note, and the last four digits only. Do not submit account numbers, BVNs, or NINs.
- A projected settlement waterfall starts from the selected sale offer. Each deduction needs a reason and authority. The loan-related deduction total cannot exceed the recorded obligation, and all deductions cannot exceed expected gross proceeds.
- GMP clocks are calculated from receipt time for selected GMP lots. Automatic 24/40/48-hour notifications are not implemented.

## API mode remains disabled

Before an API or webhook integration can be implemented, BOA must provide official API documentation, authentication and signing rules, test environment details, payment status semantics, settlement-file format, idempotency rules, and reconciliation identifiers. Credentials must be stored as Worker secrets and must never enter the web bundle. Until then, FAaaS records evidence and references only.

## Meaning of statuses

- `expected`: obligation or proceeds are forecast.
- `submitted`: an instruction or request has been submitted elsewhere.
- `approved`: a payment instruction has approval evidence in the external process.
- `paid`: a bank/provider reference or evidence has been recorded.
- `reconciled`: the recorded payment is marked matched to its amount and recipient.
- `partially_paid`, `failed`, `returned`, `disputed`, and `overdue` are exception states.

The application does not label an estimate as a confirmed sale, bank settlement, or farmer payout.
