ALTER TABLE farm_record_cards ADD COLUMN polygon_status TEXT NOT NULL DEFAULT 'not_measured';
ALTER TABLE farm_record_cards ADD COLUMN polygon_geojson TEXT;
ALTER TABLE farm_record_cards ADD COLUMN boundary_track_json TEXT;
ALTER TABLE evidence_packages ADD COLUMN walked_area_ha REAL;
ALTER TABLE farm_record_cards ADD COLUMN walked_area_ha REAL;
