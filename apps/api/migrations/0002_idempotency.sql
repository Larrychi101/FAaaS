CREATE UNIQUE INDEX idx_jobs_external_ref_unique ON analysis_jobs(external_ref) WHERE external_ref IS NOT NULL;
