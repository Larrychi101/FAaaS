CREATE TABLE aggregator_auth_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  aggregator_id TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_aggregator_auth_users_aggregator ON aggregator_auth_users(aggregator_id);
CREATE TABLE aggregator_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES aggregator_auth_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_aggregator_sessions_user_expiry ON aggregator_sessions(user_id, expires_at);
CREATE TRIGGER aggregator_auth_email_not_hq_insert
BEFORE INSERT ON aggregator_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM agent_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;
CREATE TRIGGER aggregator_auth_email_not_hq_update
BEFORE UPDATE OF email ON aggregator_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
  OR EXISTS (SELECT 1 FROM agent_auth_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to another FAaaS user'); END;
