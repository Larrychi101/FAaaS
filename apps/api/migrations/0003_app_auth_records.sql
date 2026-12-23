ALTER TABLE agents ADD COLUMN profile_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE agents ADD COLUMN app_ref TEXT;
CREATE UNIQUE INDEX idx_agents_app_ref ON agents(app_ref) WHERE app_ref IS NOT NULL;
ALTER TABLE farmers ADD COLUMN profile_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE farmers ADD COLUMN app_ref TEXT;
CREATE UNIQUE INDEX idx_farmers_app_ref ON farmers(app_ref) WHERE app_ref IS NOT NULL;
ALTER TABLE plots ADD COLUMN profile_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE plots ADD COLUMN app_ref TEXT;
CREATE UNIQUE INDEX idx_plots_app_ref ON plots(app_ref) WHERE app_ref IS NOT NULL;

CREATE TABLE app_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  role TEXT NOT NULL CHECK (role IN ('hq')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE app_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_app_sessions_user_expiry ON app_sessions(user_id, expires_at);
CREATE TABLE app_login_attempts (
  attempt_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE app_records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  value_json TEXT NOT NULL,
  idempotency_key TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (collection, id),
  UNIQUE (collection, idempotency_key)
);
CREATE INDEX idx_app_records_collection_created ON app_records(collection, created_at);
