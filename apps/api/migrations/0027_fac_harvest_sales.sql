CREATE TABLE fac_harvest_bookings (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  aggregation_centre TEXT NOT NULL,
  scheduled_for TEXT NOT NULL,
  farmer_lot_reference TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled','received','cancelled')),
  idempotency_key TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fac_id,idempotency_key)
);
CREATE INDEX idx_fac_harvest_bookings_cohort ON fac_harvest_bookings(fac_id,cohort_id,status,scheduled_for);
CREATE INDEX idx_fac_harvest_bookings_pipeline ON fac_harvest_bookings(fac_id,pipeline_id,scheduled_for);

CREATE TABLE fac_warehouse_receipts (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  cohort_id TEXT NOT NULL REFERENCES fac_cohorts(id),
  pipeline_id TEXT NOT NULL REFERENCES fac_farmer_pipeline(id),
  booking_id TEXT NOT NULL UNIQUE REFERENCES fac_harvest_bookings(id),
  receipt_number TEXT NOT NULL,
  farmer_lot_reference TEXT,
  gross_weight_kg REAL NOT NULL CHECK(gross_weight_kg>0),
  tare_weight_kg REAL NOT NULL CHECK(tare_weight_kg>=0 AND tare_weight_kg<gross_weight_kg),
  net_weight_kg REAL NOT NULL CHECK(net_weight_kg>0),
  moisture_percent REAL CHECK(moisture_percent IS NULL OR (moisture_percent>=0 AND moisture_percent<=100)),
  grade TEXT NOT NULL,
  accepted_quantity_kg REAL NOT NULL CHECK(accepted_quantity_kg>=0),
  rejected_quantity_kg REAL NOT NULL CHECK(rejected_quantity_kg>=0),
  rejection_reason TEXT,
  receiving_officer TEXT NOT NULL,
  farmer_acknowledgement_method TEXT CHECK(farmer_acknowledgement_method IS NULL OR farmer_acknowledgement_method IN ('otp','whatsapp','signature','thumbprint','witnessed_verbal')),
  farmer_acknowledgement_reference TEXT,
  received_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(ABS(net_weight_kg-(gross_weight_kg-tare_weight_kg))<0.01),
  CHECK(accepted_quantity_kg+rejected_quantity_kg<=net_weight_kg+0.01),
  CHECK(rejected_quantity_kg=0 OR length(trim(COALESCE(rejection_reason,'')))>=4),
  UNIQUE(fac_id,receipt_number)
);
CREATE INDEX idx_fac_receipts_cohort ON fac_warehouse_receipts(fac_id,cohort_id,received_at);
CREATE INDEX idx_fac_receipts_pipeline ON fac_warehouse_receipts(fac_id,pipeline_id,received_at);

CREATE TABLE fac_sale_offers (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  receipt_id TEXT NOT NULL REFERENCES fac_warehouse_receipts(id),
  route_type TEXT NOT NULL CHECK(route_type IN ('gmp','contracted_offtaker','open_market','processor','other')),
  buyer_name TEXT NOT NULL,
  buyer_reference TEXT,
  price_per_kg REAL NOT NULL CHECK(price_per_kg>=0),
  transport_cost REAL NOT NULL DEFAULT 0 CHECK(transport_cost>=0),
  storage_cost REAL NOT NULL DEFAULT 0 CHECK(storage_cost>=0),
  handling_cost REAL NOT NULL DEFAULT 0 CHECK(handling_cost>=0),
  offer_reference TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_sale_offers_receipt ON fac_sale_offers(fac_id,receipt_id,created_at);

CREATE TABLE fac_sales (
  id TEXT PRIMARY KEY,
  fac_id TEXT NOT NULL REFERENCES fac_organizations(id),
  receipt_id TEXT NOT NULL UNIQUE REFERENCES fac_warehouse_receipts(id),
  offer_id TEXT NOT NULL UNIQUE REFERENCES fac_sale_offers(id),
  route_type TEXT NOT NULL CHECK(route_type IN ('gmp','contracted_offtaker','open_market','processor','other')),
  buyer_name TEXT NOT NULL,
  buyer_reference TEXT,
  quantity_kg REAL NOT NULL CHECK(quantity_kg>0),
  price_per_kg REAL NOT NULL CHECK(price_per_kg>=0),
  expected_gross_proceeds REAL NOT NULL CHECK(expected_gross_proceeds>=0),
  estimated_costs REAL NOT NULL CHECK(estimated_costs>=0),
  selection_authority TEXT NOT NULL,
  selection_reason TEXT NOT NULL,
  selected_by TEXT NOT NULL,
  selected_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fac_sales_fac_selected ON fac_sales(fac_id,selected_at);
