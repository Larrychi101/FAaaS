ALTER TABLE imagery_assets ADD COLUMN imagery_hash TEXT;
ALTER TABLE imagery_assets ADD COLUMN submitted_by_user_id TEXT;
ALTER TABLE analysis_jobs ADD COLUMN imagery_hash TEXT;
ALTER TABLE analysis_jobs ADD COLUMN preprocessing_version TEXT NOT NULL DEFAULT 'greenscape-rgb-clip-v1';
ALTER TABLE analysis_jobs ADD COLUMN run_generation INTEGER NOT NULL DEFAULT 0;
ALTER TABLE analysis_jobs ADD COLUMN supersedes_job_id TEXT REFERENCES analysis_jobs(id);
ALTER TABLE analysis_jobs ADD COLUMN force_reason TEXT;
ALTER TABLE analysis_jobs ADD COLUMN quarantine_reason TEXT;
ALTER TABLE analysis_jobs ADD COLUMN raw_response_key TEXT;
ALTER TABLE analysis_jobs ADD COLUMN legacy_review_state TEXT;
ALTER TABLE plot_evidence ADD COLUMN checkpoint_sha256 TEXT;
ALTER TABLE plot_evidence ADD COLUMN imagery_hash TEXT;
ALTER TABLE plot_evidence ADD COLUMN polygons_key TEXT;

UPDATE analysis_jobs SET status='running' WHERE status='processing';
UPDATE analysis_jobs SET legacy_review_state=CASE status WHEN 'reviewed' THEN 'accepted' WHEN 'follow_up' THEN 'sent_back_to_agent' ELSE NULL END WHERE status IN ('reviewed','follow_up');
UPDATE analysis_jobs SET status='completed' WHERE status IN ('reviewed','follow_up') AND imagery_hash IS NOT NULL AND EXISTS (SELECT 1 FROM plot_evidence e WHERE e.job_id=analysis_jobs.id AND e.checkpoint_sha256 IS NOT NULL);
UPDATE analysis_jobs SET status='quarantined',quarantine_reason='legacy_review_state_unverified' WHERE status IN ('reviewed','follow_up');
UPDATE analysis_jobs SET status='quarantined',quarantine_reason='legacy_result_unverified'
  WHERE status='completed' AND (imagery_hash IS NULL OR NOT EXISTS (SELECT 1 FROM plot_evidence e WHERE e.job_id=analysis_jobs.id AND e.checkpoint_sha256 IS NOT NULL));

CREATE UNIQUE INDEX idx_analysis_jobs_deterministic_identity
  ON analysis_jobs(plot_id, imagery_hash, model_version, preprocessing_version, run_generation)
  WHERE imagery_hash IS NOT NULL;
CREATE INDEX idx_analysis_jobs_review_queue ON analysis_jobs(status, created_at);

CREATE TABLE plot_reviews (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL UNIQUE REFERENCES analysis_jobs(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  agent_id TEXT REFERENCES agents(id),
  state TEXT NOT NULL CHECK(state IN ('not_ready','waiting_main_office','sent_back_to_agent','accepted','closed')) DEFAULT 'not_ready',
  farmer_summary TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_plot_reviews_state ON plot_reviews(state, updated_at);
CREATE INDEX idx_plot_reviews_agent ON plot_reviews(agent_id, state, updated_at);
INSERT INTO plot_reviews(id,job_id,plot_id,farmer_id,agent_id,state)
SELECT 'legacy-review-' || j.id,j.id,j.plot_id,j.farmer_id,j.agent_id,
  CASE WHEN j.status='completed' AND j.legacy_review_state='accepted' THEN 'accepted'
       WHEN j.status='completed' AND j.legacy_review_state='sent_back_to_agent' AND j.agent_id IS NOT NULL THEN 'sent_back_to_agent'
       ELSE 'not_ready' END
FROM analysis_jobs j WHERE j.legacy_review_state IS NOT NULL;

CREATE TABLE review_decisions (
  id TEXT PRIMARY KEY,
  review_id TEXT NOT NULL REFERENCES plot_reviews(id),
  job_id TEXT NOT NULL REFERENCES analysis_jobs(id),
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('accepted','sent_back_to_agent','closed','retry_requested')),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_review_decisions_review ON review_decisions(review_id, created_at);

CREATE TABLE correction_pins (
  id TEXT PRIMARY KEY,
  review_id TEXT NOT NULL REFERENCES plot_reviews(id),
  job_id TEXT NOT NULL REFERENCES analysis_jobs(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  agent_id TEXT REFERENCES agents(id),
  longitude REAL NOT NULL CHECK(longitude BETWEEN -180 AND 180),
  latitude REAL NOT NULL CHECK(latitude BETWEEN -90 AND 90),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK(status IN ('waiting','sent_back','checking','checked','resolved','dismissed')) DEFAULT 'waiting',
  required INTEGER NOT NULL DEFAULT 1 CHECK(required IN (0,1)),
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_correction_pins_review ON correction_pins(review_id, status);
CREATE INDEX idx_correction_pins_agent ON correction_pins(agent_id, status);

CREATE TABLE agent_correction_tasks (
  id TEXT PRIMARY KEY,
  review_id TEXT NOT NULL UNIQUE REFERENCES plot_reviews(id),
  job_id TEXT NOT NULL REFERENCES analysis_jobs(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  agent_id TEXT NOT NULL REFERENCES agents(id),
  title TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('open','in_progress','completed','cancelled')) DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_agent_correction_tasks_agent ON agent_correction_tasks(agent_id, status, updated_at);
INSERT INTO agent_correction_tasks(id,review_id,job_id,plot_id,farmer_id,agent_id,title,reason,status)
SELECT 'legacy-correction-' || r.job_id,r.id,r.job_id,r.plot_id,r.farmer_id,r.agent_id,'Review migrated follow-up','Migrated legacy follow_up review; confirm the farm picture corrections.','open'
FROM plot_reviews r JOIN analysis_jobs j ON j.id=r.job_id
WHERE j.legacy_review_state='sent_back_to_agent' AND r.state='sent_back_to_agent' AND r.agent_id IS NOT NULL;
