CREATE TABLE fac_farmer_payment_readiness (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  account_status TEXT NOT NULL DEFAULT 'unknown' CHECK(account_status IN ('unknown','opened','confirmed')),
  account_name_matched INTEGER NOT NULL DEFAULT 0 CHECK(account_name_matched IN (0,1)),
  phone_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(phone_confirmed IN (0,1)),
  consent_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(consent_confirmed IN (0,1)),
  payment_details_verified INTEGER NOT NULL DEFAULT 0 CHECK(payment_details_verified IN (0,1)),
  account_last_four TEXT CHECK(account_last_four IS NULL OR account_last_four GLOB '[0-9][0-9][0-9][0-9]'),
  issue TEXT,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fac_id,pipeline_id)
);
CREATE INDEX idx_fac_payment_readiness_cohort ON fac_farmer_payment_readiness(fac_id,cohort_id,account_status,payment_details_verified);

CREATE TABLE fac_payments (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT REFERENCES fac_farmer_pipeline(id),
  receipt_id TEXT REFERENCES fac_warehouse_receipts(id),
  payment_reference TEXT NOT NULL,
  payment_type TEXT NOT NULL CHECK(payment_type IN ('boa_financing_to_fac','boa_payment_to_supplier','gmp_proceeds','offtaker_proceeds','boa_repayment','farmer_net_payout','fac_service_fee','refund','shortfall_payment','other_deduction')),
  payer TEXT NOT NULL,
  payee TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK(amount_minor>0),
  paid_amount_minor INTEGER CHECK(paid_amount_minor IS NULL OR paid_amount_minor>0),
  currency TEXT NOT NULL DEFAULT 'NGN' CHECK(currency='NGN'),
  purpose TEXT NOT NULL,
  due_date TEXT,
  submitted_at TEXT,
  paid_at TEXT,
  provider_reference TEXT,
  bank_reference TEXT,
  evidence_reference TEXT,
  status TEXT NOT NULL DEFAULT 'expected' CHECK(status IN ('expected','submitted','approved','paid','reconciled','partially_paid','failed','returned','disputed','overdue')),
  reconciliation_status TEXT NOT NULL DEFAULT 'unreconciled' CHECK(reconciliation_status IN ('unreconciled','matched','mismatch')),
  import_source TEXT,
  idempotency_key TEXT NOT NULL,
  created_by TEXT NOT NULL,
  approved_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(status NOT IN ('paid','reconciled','partially_paid') OR length(trim(COALESCE(provider_reference,'')))>0 OR length(trim(COALESCE(bank_reference,'')))>0 OR length(trim(COALESCE(evidence_reference,'')))>0),
  CHECK(status!='partially_paid' OR (paid_amount_minor IS NOT NULL AND paid_amount_minor<amount_minor)),
  CHECK(status NOT IN ('paid','reconciled') OR paid_amount_minor=amount_minor),
  CHECK(status!='reconciled' OR reconciliation_status='matched'),
  UNIQUE(fac_id,payment_reference),
  UNIQUE(fac_id,idempotency_key)
);
CREATE INDEX idx_fac_payments_cohort_status ON fac_payments(fac_id,cohort_id,status,due_date);
CREATE INDEX idx_fac_payments_receipt ON fac_payments(fac_id,receipt_id,payment_type);
CREATE INDEX idx_fac_payments_pipeline ON fac_payments(fac_id,pipeline_id,payment_type);

CREATE TABLE fac_settlement_estimates (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  receipt_id TEXT NOT NULL UNIQUE REFERENCES fac_warehouse_receipts(id),
  sale_id TEXT NOT NULL UNIQUE REFERENCES fac_sales(id),
  gross_proceeds_minor INTEGER NOT NULL CHECK(gross_proceeds_minor>=0),
  deductions_json TEXT NOT NULL,
  total_deductions_minor INTEGER NOT NULL CHECK(total_deductions_minor>=0),
  net_estimate_minor INTEGER NOT NULL CHECK(net_estimate_minor>=0),
  settlement_route TEXT,
  recorded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_settlements_cohort ON fac_settlement_estimates(fac_id,cohort_id,created_at);
