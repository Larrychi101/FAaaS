CREATE TABLE whatsapp_outbound_messages (
  id TEXT PRIMARY KEY,
  provider_message_id TEXT UNIQUE,
  agent_id TEXT REFERENCES agents(id),
  phone_e164 TEXT NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('sent','delivered','read','failed')) DEFAULT 'sent',
  error_code TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_whatsapp_outbound_agent_status ON whatsapp_outbound_messages(agent_id, status, created_at);
