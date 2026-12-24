ALTER TABLE whatsapp_messages ADD COLUMN visit_id TEXT REFERENCES field_visits(id);
ALTER TABLE whatsapp_messages ADD COLUMN package_id TEXT REFERENCES evidence_packages(id);
CREATE INDEX idx_whatsapp_messages_quarantine ON whatsapp_messages(status, received_at, agent_id);
