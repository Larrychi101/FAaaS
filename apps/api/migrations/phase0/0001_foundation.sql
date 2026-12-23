PRAGMA foreign_keys = ON;

CREATE TABLE locations (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), parent_id TEXT REFERENCES locations(id), level TEXT NOT NULL CHECK(level IN ('state','lga','clan','community','ward','village')),
  canonical_name TEXT NOT NULL, canonical_code TEXT, verification_status TEXT NOT NULL CHECK(verification_status IN ('unverified','verified')) DEFAULT 'unverified',
  source_name TEXT NOT NULL, source_version TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
  UNIQUE(parent_id, level, canonical_name), UNIQUE(canonical_code)
);
CREATE INDEX idx_locations_parent ON locations(parent_id, level);
CREATE INDEX idx_locations_level_name ON locations(level, canonical_name);

CREATE TABLE users (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), role TEXT NOT NULL CHECK(role IN ('farmer','agent','hq_ops','hq_admin','aggregator','gov_viewer','service')),
  email TEXT, phone_e164 TEXT CHECK(phone_e164 IS NULL OR (substr(phone_e164,1,1)='+' AND substr(phone_e164,2,1) GLOB '[1-9]' AND phone_e164 NOT GLOB '*[^0-9+]*' AND substr(phone_e164,2) NOT LIKE '%+%' AND length(phone_e164) BETWEEN 9 AND 16)), status TEXT NOT NULL CHECK(status IN ('pending','active','locked','disabled')) DEFAULT 'pending',
  mfa_required INTEGER NOT NULL DEFAULT 0 CHECK(mfa_required IN (0,1)),
  token_version INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
  CHECK(email IS NOT NULL OR phone_e164 IS NOT NULL), CHECK(role!='hq_admin' OR mfa_required=1)
);
CREATE UNIQUE INDEX idx_users_email ON users(email COLLATE NOCASE) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX idx_users_phone ON users(phone_e164) WHERE phone_e164 IS NOT NULL;
CREATE INDEX idx_users_role_status ON users(role,status);

CREATE TABLE agents (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), user_id TEXT NOT NULL UNIQUE REFERENCES users(id), unique_agent_id TEXT NOT NULL UNIQUE,
  state_id TEXT REFERENCES locations(id), lga_id TEXT REFERENCES locations(id), created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE agent_communities (agent_id TEXT NOT NULL REFERENCES agents(id), community_id TEXT NOT NULL REFERENCES locations(id), created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(agent_id,community_id));
CREATE INDEX idx_agent_communities_community ON agent_communities(community_id,agent_id);
CREATE TABLE aggregator_assignments (user_id TEXT NOT NULL REFERENCES users(id), aggregator_id TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(user_id,aggregator_id));
CREATE INDEX idx_aggregator_assignments_id ON aggregator_assignments(aggregator_id,user_id);

CREATE TABLE farmers (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), user_id TEXT NOT NULL UNIQUE REFERENCES users(id), agent_id TEXT REFERENCES agents(id),
  state_id TEXT REFERENCES locations(id), lga_id TEXT REFERENCES locations(id), community_id TEXT REFERENCES locations(id),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_farmers_agent ON farmers(agent_id,created_at);
CREATE INDEX idx_farmers_community ON farmers(community_id,created_at);

CREATE TABLE consents (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), farmer_id TEXT NOT NULL REFERENCES farmers(id), purpose TEXT NOT NULL,
  agreement_version TEXT NOT NULL, agreement_text_hash TEXT NOT NULL CHECK(length(agreement_text_hash)=64), language TEXT NOT NULL,
  method TEXT NOT NULL CHECK(method IN ('verbal','written','thumbprint','whatsapp')), read_aloud_by TEXT, witness_name TEXT,
  captured_at TEXT NOT NULL CHECK(julianday(captured_at) IS NOT NULL), captured_by_agent_id TEXT REFERENCES agents(id), artifact_r2_key TEXT, revoked_at TEXT CHECK(revoked_at IS NULL OR julianday(revoked_at) IS NOT NULL),
  updated_at TEXT NOT NULL CHECK(julianday(updated_at) IS NOT NULL), version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_consents_farmer_purpose ON consents(farmer_id,purpose,captured_at);

CREATE TABLE audit_events (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), actor_user_id TEXT REFERENCES users(id), action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
  before_hash TEXT, after_hash TEXT, reason_code TEXT, purpose TEXT, request_id TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX idx_audit_events_actor_time ON audit_events(actor_user_id,created_at);
CREATE INDEX idx_audit_events_entity_time ON audit_events(entity_type,entity_id,created_at);
CREATE TRIGGER audit_events_no_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT,'audit_events is append-only'); END;
CREATE TRIGGER audit_events_no_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT,'audit_events is append-only'); END;

CREATE TABLE outbox (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), event_type TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
  payload_ref TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','published','failed')) DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_outbox_status_time ON outbox(status,created_at);
CREATE TABLE integration_events (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), source TEXT NOT NULL, external_id TEXT, event_type TEXT NOT NULL, payload_ref TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('received','processing','completed','failed','quarantined')) DEFAULT 'received', received_at TEXT NOT NULL CHECK(julianday(received_at) IS NOT NULL), processed_at TEXT CHECK(processed_at IS NULL OR julianday(processed_at) IS NOT NULL), updated_at TEXT NOT NULL CHECK(julianday(updated_at) IS NOT NULL), version INTEGER NOT NULL DEFAULT 1,
  UNIQUE(source,external_id)
);
CREATE INDEX idx_integration_events_status_time ON integration_events(status,received_at);
CREATE TABLE idempotency_keys (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), principal_id TEXT NOT NULL, key_hash TEXT NOT NULL, request_hash TEXT NOT NULL,
  response_status INTEGER NOT NULL, response_body TEXT NOT NULL, expires_at TEXT NOT NULL CHECK(julianday(expires_at) IS NOT NULL), created_at TEXT NOT NULL CHECK(julianday(created_at) IS NOT NULL),
  UNIQUE(principal_id,key_hash)
);
CREATE INDEX idx_idempotency_expiry ON idempotency_keys(expires_at);

CREATE TABLE auth_sessions (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), user_id TEXT NOT NULL REFERENCES users(id), otp_challenge_id TEXT UNIQUE REFERENCES otp_challenges(id), refresh_token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL CHECK(julianday(expires_at) IS NOT NULL), rotated_from TEXT REFERENCES auth_sessions(id), revoked_at TEXT CHECK(revoked_at IS NULL OR julianday(revoked_at) IS NOT NULL), created_at TEXT NOT NULL CHECK(julianday(created_at) IS NOT NULL), updated_at TEXT NOT NULL CHECK(julianday(updated_at) IS NOT NULL), version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_auth_sessions_user_expiry ON auth_sessions(user_id,expires_at);
CREATE UNIQUE INDEX idx_auth_sessions_rotated_from ON auth_sessions(rotated_from) WHERE rotated_from IS NOT NULL;
CREATE TABLE otp_challenges (
  id TEXT PRIMARY KEY CHECK(length(id)=26 AND id NOT GLOB '*[^0-9A-HJKMNP-TV-Z]*'), user_id TEXT REFERENCES users(id), phone_e164 TEXT NOT NULL,
  code_hash TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, max_attempts INTEGER NOT NULL DEFAULT 5,
  expires_at TEXT NOT NULL CHECK(julianday(expires_at) IS NOT NULL), consumed_at TEXT CHECK(consumed_at IS NULL OR julianday(consumed_at) IS NOT NULL), locked_until TEXT CHECK(locked_until IS NULL OR julianday(locked_until) IS NOT NULL), created_at TEXT NOT NULL CHECK(julianday(created_at) IS NOT NULL), updated_at TEXT NOT NULL CHECK(julianday(updated_at) IS NOT NULL), version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_otp_phone_time ON otp_challenges(phone_e164,created_at);
CREATE TABLE auth_rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, window_started_at TEXT NOT NULL CHECK(julianday(window_started_at) IS NOT NULL), updated_at TEXT NOT NULL CHECK(julianday(updated_at) IS NOT NULL));
