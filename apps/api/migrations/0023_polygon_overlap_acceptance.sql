ALTER TABLE evidence_packages ADD COLUMN overlap_area_m2 REAL;
ALTER TABLE evidence_packages ADD COLUMN overlap_ratio REAL;
ALTER TABLE evidence_packages ADD COLUMN spatial_warning TEXT;
ALTER TABLE farm_record_cards ADD COLUMN overlap_area_m2 REAL;
ALTER TABLE farm_record_cards ADD COLUMN overlap_ratio REAL;
ALTER TABLE farm_record_cards ADD COLUMN spatial_warning TEXT;

CREATE TABLE evidence_decision_outbox (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES evidence_packages(id),
  decision TEXT NOT NULL CHECK(decision IN ('accepted','sent_back')),
  task_id TEXT,
  agent_id TEXT,
  message_text TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending','queued','sent','disabled','failed')) DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(package_id, decision)
);
