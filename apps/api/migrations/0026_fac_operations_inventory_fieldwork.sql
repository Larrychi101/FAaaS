CREATE TABLE fac_inventory_items (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT REFERENCES fac_cohorts(id),
  item_name TEXT NOT NULL,
  sku TEXT,
  unit TEXT NOT NULL,
  supplier TEXT,
  store_location TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_fac_inventory_sku ON fac_inventory_items(fac_id,sku) WHERE sku IS NOT NULL;
CREATE INDEX idx_fac_inventory_fac_cohort ON fac_inventory_items(fac_id,cohort_id,updated_at);

CREATE TABLE fac_inventory_events (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  item_id TEXT NOT NULL REFERENCES fac_inventory_items(id),
  cohort_id TEXT REFERENCES fac_cohorts(id),
  pipeline_id TEXT REFERENCES fac_farmer_pipeline(id),
  agent_id TEXT REFERENCES agents(id),
  event_type TEXT NOT NULL CHECK(event_type IN ('received','dispatch','acknowledgement','loss','damage','return')),
  quantity REAL NOT NULL CHECK(quantity>0),
  quantity_delta REAL NOT NULL,
  destination_type TEXT,
  destination_ref TEXT,
  dispatch_event_id TEXT REFERENCES fac_inventory_events(id),
  acknowledgement_method TEXT CHECK(acknowledgement_method IS NULL OR acknowledgement_method IN ('otp','whatsapp','signature','thumbprint','witnessed_verbal')),
  acknowledgement_reference TEXT,
  supplier_reference TEXT,
  reason TEXT,
  idempotency_key TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fac_id,idempotency_key)
);
CREATE INDEX idx_fac_inventory_events_item ON fac_inventory_events(fac_id,item_id,created_at);
CREATE INDEX idx_fac_inventory_events_pipeline ON fac_inventory_events(fac_id,pipeline_id,created_at);

CREATE TABLE fac_allocation_inputs (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  allocation_id TEXT NOT NULL REFERENCES fac_allocations(id),
  item_id TEXT NOT NULL REFERENCES fac_inventory_items(id),
  approved_quantity REAL NOT NULL CHECK(approved_quantity>0),
  approved_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(allocation_id,item_id)
);
CREATE INDEX idx_fac_allocation_inputs_item ON fac_allocation_inputs(fac_id,item_id,allocation_id);

CREATE TABLE fac_equipment_assets (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT REFERENCES fac_cohorts(id),
  asset_name TEXT NOT NULL,
  category TEXT NOT NULL,
  serial_number TEXT NOT NULL,
  condition TEXT NOT NULL DEFAULT 'good' CHECK(condition IN ('new','good','needs_repair','damaged','lost')),
  status TEXT NOT NULL DEFAULT 'in_store' CHECK(status IN ('in_store','assigned','returned','retired','lost')),
  custodian_type TEXT NOT NULL DEFAULT 'fac' CHECK(custodian_type IN ('fac','agent','farmer')),
  custodian_ref TEXT,
  return_or_ownership_terms TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fac_id,serial_number)
);
CREATE INDEX idx_fac_equipment_custodian ON fac_equipment_assets(fac_id,custodian_type,custodian_ref,status);

CREATE TABLE fac_equipment_events (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES fac_equipment_assets(id),
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_json TEXT NOT NULL,
  next_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_equipment_events_asset ON fac_equipment_events(fac_id,asset_id,created_at);

CREATE TABLE fac_crop_observations (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  crop_stage TEXT NOT NULL,
  planted_on TEXT,
  water_source TEXT,
  irrigation_need TEXT NOT NULL DEFAULT 'not_assessed' CHECK(irrigation_need IN ('not_assessed','none','support_needed','urgent')),
  expected_yield_min_kg REAL,
  expected_yield_max_kg REAL,
  confidence TEXT NOT NULL CHECK(confidence IN ('low','medium','high')),
  risk_summary TEXT NOT NULL DEFAULT '',
  next_action TEXT NOT NULL DEFAULT '',
  recorded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(expected_yield_min_kg IS NULL OR expected_yield_min_kg>=0),
  CHECK(expected_yield_max_kg IS NULL OR expected_yield_max_kg>=0),
  CHECK(expected_yield_min_kg IS NULL OR expected_yield_max_kg IS NULL OR expected_yield_max_kg>=expected_yield_min_kg)
);
CREATE INDEX idx_fac_crop_observations_pipeline ON fac_crop_observations(fac_id,pipeline_id,created_at);
