ALTER TABLE farmer_applications RENAME TO farmer_applications_ikwuano;
CREATE TABLE farmer_applications (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  agent_id TEXT REFERENCES agents(id),
  profile_json TEXT NOT NULL,
  postcode TEXT,
  postcode_result_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TEXT,
  reviewed_by TEXT
);
INSERT INTO farmer_applications(id,status,agent_id,profile_json,postcode,postcode_result_json,created_at,updated_at,reviewed_at,reviewed_by)
SELECT id,status,agent_id,profile_json,postcode,postcode_result_json,created_at,updated_at,reviewed_at,reviewed_by FROM farmer_applications_ikwuano;
DROP TABLE farmer_applications_ikwuano;
CREATE INDEX idx_farmer_applications_agent_status ON farmer_applications(agent_id,status,created_at);
CREATE INDEX idx_farmer_applications_created ON farmer_applications(created_at);
