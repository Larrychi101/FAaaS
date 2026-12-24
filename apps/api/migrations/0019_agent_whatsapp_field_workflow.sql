CREATE TABLE whatsapp_identities (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL UNIQUE REFERENCES agents(id) ON DELETE CASCADE,
  phone_e164 TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('linked','suspended','unlinked')) DEFAULT 'linked',
  linked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  unlinked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE whatsapp_link_challenges (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_whatsapp_link_challenges_agent ON whatsapp_link_challenges(agent_id, created_at);

CREATE TABLE whatsapp_messages (
  id TEXT PRIMARY KEY,
  wa_message_id TEXT NOT NULL UNIQUE,
  phone_e164 TEXT,
  agent_id TEXT REFERENCES agents(id),
  message_type TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL CHECK(status IN ('received','processing','processed','quarantined','failed')) DEFAULT 'received',
  retry_count INTEGER NOT NULL DEFAULT 0,
  received_at TEXT NOT NULL,
  processed_at TEXT,
  error_code TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_whatsapp_messages_status ON whatsapp_messages(status, received_at);

CREATE TABLE whatsapp_sessions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  identity_id TEXT NOT NULL REFERENCES whatsapp_identities(id) ON DELETE CASCADE,
  state TEXT NOT NULL CHECK(state IN ('idle','choosing_task','choosing_farmer','confirming_farmer_plot','collecting_location','collecting_photos','collecting_notes','reviewing_submission','submitted','correction_collecting_photos')) DEFAULT 'idle',
  task_ref TEXT,
  farmer_id TEXT REFERENCES farmers(id),
  plot_id TEXT REFERENCES plots(id),
  visit_id TEXT,
  package_id TEXT,
  context_json TEXT NOT NULL DEFAULT '{}',
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_whatsapp_sessions_identity ON whatsapp_sessions(identity_id);
CREATE INDEX idx_whatsapp_sessions_agent_expiry ON whatsapp_sessions(agent_id, expires_at);

CREATE TABLE field_visits (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  task_ref TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('in_progress','submitted','accepted','sent_back','cancelled')) DEFAULT 'in_progress',
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_field_visits_agent_state ON field_visits(agent_id, state, updated_at);
CREATE INDEX idx_field_visits_plot_created ON field_visits(plot_id, created_at);

CREATE TABLE field_boundary_points (
  id TEXT PRIMARY KEY,
  visit_id TEXT NOT NULL REFERENCES field_visits(id) ON DELETE CASCADE,
  agent_id TEXT NOT NULL REFERENCES agents(id),
  sequence INTEGER NOT NULL CHECK(sequence > 0),
  longitude REAL NOT NULL CHECK(longitude BETWEEN -180 AND 180),
  latitude REAL NOT NULL CHECK(latitude BETWEEN -90 AND 90),
  captured_at TEXT NOT NULL,
  UNIQUE(visit_id, sequence)
);
CREATE INDEX idx_field_boundary_points_visit ON field_boundary_points(visit_id, sequence);

CREATE TABLE evidence_packages (
  id TEXT PRIMARY KEY,
  visit_id TEXT NOT NULL REFERENCES field_visits(id),
  agent_id TEXT NOT NULL REFERENCES agents(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  task_ref TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  supersedes_package_id TEXT REFERENCES evidence_packages(id),
  status TEXT NOT NULL CHECK(status IN ('draft','submitted','in_review','accepted','sent_back','superseded','quarantined')) DEFAULT 'draft',
  note TEXT NOT NULL DEFAULT '',
  note_skipped INTEGER NOT NULL DEFAULT 0 CHECK(note_skipped IN (0,1)),
  location_exception_reason TEXT,
  submission_exception TEXT,
  boundary_track_json TEXT,
  polygon_status TEXT NOT NULL CHECK(polygon_status IN ('not_measured','walked_polygon','model_polygon_reviewed','combined_reviewed','manual_estimate')) DEFAULT 'not_measured',
  polygon_geojson TEXT,
  area_estimate_ha REAL,
  area_method TEXT,
  class_percentages_json TEXT,
  model_job_id TEXT REFERENCES analysis_jobs(id),
  submitted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(visit_id, version)
);
CREATE INDEX idx_evidence_packages_review_queue ON evidence_packages(status, submitted_at);
CREATE INDEX idx_evidence_packages_agent ON evidence_packages(agent_id, status, updated_at);

CREATE TABLE visit_location_pins (
  id TEXT PRIMARY KEY,
  visit_id TEXT NOT NULL REFERENCES field_visits(id),
  package_id TEXT NOT NULL REFERENCES evidence_packages(id),
  agent_id TEXT NOT NULL REFERENCES agents(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  longitude REAL NOT NULL CHECK(longitude BETWEEN -180 AND 180),
  latitude REAL NOT NULL CHECK(latitude BETWEEN -90 AND 90),
  label TEXT NOT NULL CHECK(label IN ('centre','boundary','issue')),
  label_source TEXT NOT NULL CHECK(label_source IN ('agent','default','main_office')),
  captured_at TEXT NOT NULL,
  label_updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_visit_location_pins_visit ON visit_location_pins(visit_id, created_at);
CREATE INDEX idx_visit_location_pins_package ON visit_location_pins(package_id, label);

CREATE TABLE evidence_files (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES evidence_packages(id),
  visit_id TEXT NOT NULL REFERENCES field_visits(id),
  agent_id TEXT NOT NULL REFERENCES agents(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  plot_id TEXT NOT NULL REFERENCES plots(id),
  category TEXT NOT NULL CHECK(category IN ('wide','crop','boundary','water','issue','harvest','agreement','uncategorized')),
  storage_key TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK(byte_size > 0),
  content_type TEXT NOT NULL,
  source TEXT NOT NULL CHECK(source IN ('whatsapp','dashboard')),
  wa_media_id TEXT,
  wa_message_id TEXT UNIQUE,
  captured_at TEXT,
  status TEXT NOT NULL CHECK(status IN ('stored','quarantined','deleted')) DEFAULT 'stored',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(package_id, sha256)
);
CREATE INDEX idx_evidence_files_package ON evidence_files(package_id, category, created_at);

CREATE TABLE evidence_package_events (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES evidence_packages(id),
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_evidence_package_events_package ON evidence_package_events(package_id, created_at);

CREATE TABLE farm_record_cards (
  plot_id TEXT PRIMARY KEY REFERENCES plots(id),
  farmer_id TEXT NOT NULL REFERENCES farmers(id),
  accepted_package_id TEXT NOT NULL REFERENCES evidence_packages(id),
  reviewed_area_ha_estimate REAL,
  area_method TEXT NOT NULL,
  class_percentages_json TEXT,
  accepted_version INTEGER NOT NULL,
  reviewed_by TEXT NOT NULL,
  reviewed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  next_task_ref TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
