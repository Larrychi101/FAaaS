CREATE TABLE fac_organizations (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  legal_name TEXT,
  registration_number TEXT,
  directors_json TEXT NOT NULL DEFAULT '[]',
  coverage_json TEXT NOT NULL DEFAULT '[]',
  warehouse_points_json TEXT NOT NULL DEFAULT '[]',
  logistics_capacity_json TEXT NOT NULL DEFAULT '{}',
  field_team_json TEXT NOT NULL DEFAULT '[]',
  authorized_users_json TEXT NOT NULL DEFAULT '[]',
  bank_readiness_json TEXT NOT NULL DEFAULT '{}',
  supporting_documents_json TEXT NOT NULL DEFAULT '[]',
  boa_accreditation_status TEXT NOT NULL DEFAULT 'not_recorded' CHECK(boa_accreditation_status IN ('not_recorded','pending','recognized','not_recognized','expired')),
  reported_boa_accreditation_status TEXT NOT NULL DEFAULT 'not_provided' CHECK(reported_boa_accreditation_status IN ('not_provided','pending','recognized','not_recognized','expired')),
  boa_accreditation_reference TEXT,
  boa_accreditation_review_reason TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','submitted','under_review','approved','suspended','rejected')),
  review_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by TEXT,
  reviewed_at TEXT
);
CREATE INDEX idx_fac_organizations_status ON fac_organizations(status,updated_at);

CREATE TABLE fac_auth_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('fac_admin','operations_manager','field_supervisor','storekeeper','aggregation_officer','finance_officer','viewer')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_auth_users_org ON fac_auth_users(fac_id,role,active);
CREATE TABLE fac_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES fac_auth_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_sessions_user_expiry ON fac_sessions(user_id,expires_at);
CREATE TRIGGER fac_auth_email_unique_insert
BEFORE INSERT ON fac_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM agent_auth_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aggregator_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;
CREATE TRIGGER fac_auth_email_unique_update
BEFORE UPDATE OF email ON fac_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM agent_auth_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM aggregator_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;
CREATE TRIGGER aggregator_auth_email_not_fac_insert
BEFORE INSERT ON aggregator_auth_users
WHEN EXISTS (SELECT 1 FROM fac_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;
CREATE TRIGGER aggregator_auth_email_not_fac_update
BEFORE UPDATE OF email ON aggregator_auth_users
WHEN EXISTS (SELECT 1 FROM fac_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;

CREATE TABLE fac_cohorts (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id) ON DELETE CASCADE,
  programme_name TEXT NOT NULL,
  season TEXT NOT NULL,
  crop TEXT NOT NULL,
  communities_json TEXT NOT NULL DEFAULT '[]',
  farmer_target INTEGER NOT NULL DEFAULT 0 CHECK(farmer_target>=0),
  hectare_target REAL NOT NULL DEFAULT 0 CHECK(hectare_target>=0),
  input_package_json TEXT NOT NULL DEFAULT '{}',
  interest_rate REAL,
  approved_fees_json TEXT NOT NULL DEFAULT '[]',
  repayment_due_date TEXT,
  eligible_sale_routes_json TEXT NOT NULL DEFAULT '[]',
  gmp_eligible INTEGER NOT NULL DEFAULT 0 CHECK(gmp_eligible IN (0,1)),
  gmp_floor_price REAL,
  aggregation_centres_json TEXT NOT NULL DEFAULT '[]',
  settlement_route TEXT,
  terms_version TEXT NOT NULL,
  boa_approval_reference TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','active','paused','closed')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_cohorts_org_status ON fac_cohorts(fac_id,status,updated_at);

CREATE TABLE fac_farmer_pipeline (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  farmer_id TEXT REFERENCES farmers(id),
  application_id TEXT REFERENCES farmer_applications(id),
  profile_json TEXT NOT NULL,
  presentation_source TEXT NOT NULL CHECK(presentation_source IN ('afan','agent','fac','main_office','import')),
  afan_chapter TEXT,
  presenting_officer TEXT,
  agent_id TEXT REFERENCES agents(id),
  proposed_hectares REAL NOT NULL CHECK(proposed_hectares>0),
  agreement_status TEXT NOT NULL DEFAULT 'pending' CHECK(agreement_status IN ('verbal','written','pending')),
  consent_status TEXT NOT NULL DEFAULT 'pending' CHECK(consent_status IN ('confirmed','pending','withdrawn')),
  status TEXT NOT NULL DEFAULT 'presented' CHECK(status IN ('presented','screening','verified','submitted_to_boa','approved','rejected','waitlisted','withdrawn')),
  verification_status TEXT NOT NULL DEFAULT 'not_started' CHECK(verification_status IN ('not_started','visit_due','in_progress','correction_required','accepted','not_measured')),
  duplicate_flags_json TEXT NOT NULL DEFAULT '[]',
  boa_decision_reference TEXT,
  review_reason TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by TEXT,
  reviewed_at TEXT
);
CREATE INDEX idx_fac_pipeline_cohort_status ON fac_farmer_pipeline(fac_id,cohort_id,status,updated_at);
CREATE INDEX idx_fac_pipeline_farmer ON fac_farmer_pipeline(farmer_id,status);
CREATE INDEX idx_fac_pipeline_application ON fac_farmer_pipeline(application_id);

CREATE TABLE fac_allocations (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  approved_hectares REAL NOT NULL CHECK(approved_hectares>0),
  input_package_json TEXT NOT NULL DEFAULT '{}',
  financing_value REAL NOT NULL DEFAULT 0 CHECK(financing_value>=0),
  repayment_obligation REAL NOT NULL DEFAULT 0 CHECK(repayment_obligation>=0),
  repayment_due_date TEXT,
  boa_approval_reference TEXT NOT NULL,
  conditions_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('draft','submitted','approved','rejected','exception')),
  created_by TEXT NOT NULL,
  approved_by TEXT NOT NULL,
  approved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(cohort_id,pipeline_id)
);
CREATE INDEX idx_fac_allocations_org_status ON fac_allocations(fac_id,status,updated_at);
