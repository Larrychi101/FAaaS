CREATE TABLE fac_performance_reviews (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  subject_type TEXT NOT NULL CHECK(subject_type IN ('farmer','fac')),
  subject_key TEXT NOT NULL,
  pipeline_id TEXT REFERENCES fac_farmer_pipeline(id),
  period_label TEXT NOT NULL,
  rating TEXT NOT NULL CHECK(rating IN ('excellent','good','watch','support_needed','strong','stable','intervention_needed')),
  ratings_json TEXT NOT NULL,
  what_went_well TEXT NOT NULL DEFAULT '',
  what_failed TEXT NOT NULL DEFAULT '',
  evidence_json TEXT NOT NULL DEFAULT '[]',
  recommendation TEXT NOT NULL CHECK(recommendation IN ('increase_allocation','maintain_allocation','reduce_allocation','pause_pending_correction','escalate_to_boa','support_visit','agronomy_advice','irrigation_help','repayment_plan','correct_record','none')),
  reviewer_notes TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
  previous_review_id TEXT REFERENCES fac_performance_reviews(id),
  status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','superseded')),
  reviewed_by TEXT NOT NULL,
  reviewed_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fac_id,cohort_id,subject_type,subject_key,period_label,version)
);
CREATE INDEX idx_fac_reviews_subject ON fac_performance_reviews(fac_id,cohort_id,subject_type,subject_key,reviewed_at);

CREATE TABLE fac_review_actions (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  review_id TEXT NOT NULL REFERENCES fac_performance_reviews(id),
  action TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','completed','cancelled')),
  outcome TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_review_actions_due ON fac_review_actions(fac_id,status,due_date);
