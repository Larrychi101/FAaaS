CREATE TABLE agent_auth_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_agent_auth_users_agent ON agent_auth_users(agent_id);
CREATE TRIGGER agent_auth_email_not_hq_insert
BEFORE INSERT ON agent_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to an HQ user'); END;
CREATE TRIGGER agent_auth_email_not_hq_update
BEFORE UPDATE OF email ON agent_auth_users
WHEN EXISTS (SELECT 1 FROM app_users WHERE email=NEW.email COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'email already belongs to an HQ user'); END;

CREATE TABLE agent_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES agent_auth_users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_agent_sessions_user_expiry ON agent_sessions(user_id, expires_at);
