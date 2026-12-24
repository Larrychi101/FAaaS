CREATE TABLE agent_password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES agent_auth_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_agent_password_resets_user_created ON agent_password_resets(user_id, created_at);

CREATE TABLE agent_password_reset_limits (
  limiter_key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL DEFAULT 0,
  window_started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
