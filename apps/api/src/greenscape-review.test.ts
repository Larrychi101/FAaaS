import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInferenceEvidence, validatePolygonCollection, publicPlainStatus } from './greenscape-review.ts';

const expected = {
  jobId: 'job-1', plotId: 'plot-1', farmerId: 'farmer-1', imageryHash: 'a'.repeat(64),
  modelVersion: 'greenscape-champion-epoch6-tta-bias-v1', preprocessingVersion: 'greenscape-rgb-clip-v1', checkpointHash: 'b'.repeat(64)
};
const summary = Object.fromEntries(['other','tall_vegetation','grassland','cropland','built_up','bare_ground','water'].map((name, index) => [name, { area_ha: index === 0 ? 0.4 : 0.1, share: index === 0 ? 0.4 : 0.1, mean_confidence: 0.8, pixel_count: 10 }]));
const result = () => ({ job_id: expected.jobId, plot_id: expected.plotId, farmer_id: expected.farmerId, imagery_hash: expected.imageryHash, model_version: expected.modelVersion, preprocessing_version: expected.preprocessingVersion, checkpoint_sha256: expected.checkpointHash, evidence: { job_id: expected.jobId, plot_id: expected.plotId, farmer_id: expected.farmerId, imagery_hash: expected.imageryHash, model_version: expected.modelVersion, preprocessing_version: expected.preprocessingVersion, checkpoint_sha256: expected.checkpointHash, analysed_area_ha: 1, claimed_area_ha: 1, area_variance_pct: 0, class_summary: structuredClone(summary), flags: [], artifacts: { polygons_geojson: 'key' } } });
const bounds = { minX: 7.4, minY: 5.4, maxX: 7.5, maxY: 5.5 };
const polygons = { type: 'FeatureCollection', metadata: { coordinate_system: 'OGC:CRS84' }, features: [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[7.41,5.41],[7.42,5.41],[7.42,5.42],[7.41,5.42],[7.41,5.41]]] }, properties: { class_name: 'cropland', area_m2: 100, confidence: 0.8 } }] };

test('valid Modal identity, class summary, and percentages pass', () => {
  assert.equal(validateInferenceEvidence(result(), expected), null);
});
test('mismatched identity, hash, checkpoint, classes, percentage sum, and confidence are rejected', () => {
  const mismatch = result(); mismatch.job_id = 'different';
  assert.equal(validateInferenceEvidence(mismatch, expected), 'job_id_mismatch');
  const wrongHash = result(); wrongHash.evidence.imagery_hash = 'c'.repeat(64);
  assert.equal(validateInferenceEvidence(wrongHash, expected), 'imagery_hash_mismatch');
  const wrongCheckpoint = result(); wrongCheckpoint.checkpoint_sha256 = 'c'.repeat(64);
  assert.equal(validateInferenceEvidence(wrongCheckpoint, expected), 'checkpoint_hash_mismatch');
  const badClass = result(); badClass.evidence.class_summary.unknown = { area_ha: 1, share: 1, mean_confidence: 0.5, pixel_count: 1 };
  assert.equal(validateInferenceEvidence(badClass, expected), 'class_names_invalid');
  const badSum = result(); badSum.evidence.class_summary.cropland.share = 0.5;
  assert.equal(validateInferenceEvidence(badSum, expected), 'class_percentages_sum_invalid');
  const badConfidence = result(); badConfidence.evidence.class_summary.cropland.mean_confidence = 2;
  assert.equal(validateInferenceEvidence(badConfidence, expected), 'confidence_invalid');
});
test('old Modal response without identity echo fields quarantines safely', () => {
  const oldResponse = result();
  delete oldResponse.farmer_id;
  delete oldResponse.preprocessing_version;
  delete oldResponse.evidence.farmer_id;
  delete oldResponse.evidence.preprocessing_version;
  assert.equal(validateInferenceEvidence(oldResponse, expected), 'farmer_id_mismatch');
});
test('mismatched plot, farmer, model, and preprocessing identities are rejected', () => {
  const wrongPlot = result(); wrongPlot.evidence.plot_id = 'plot-other';
  assert.equal(validateInferenceEvidence(wrongPlot, expected), 'plot_id_mismatch');
  const wrongFarmer = result(); wrongFarmer.farmer_id = 'farmer-other';
  assert.equal(validateInferenceEvidence(wrongFarmer, expected), 'farmer_id_mismatch');
  const wrongModel = result(); wrongModel.evidence.model_version = 'other-model';
  assert.equal(validateInferenceEvidence(wrongModel, expected), 'model_version_mismatch');
  const wrongPreprocessing = result(); wrongPreprocessing.preprocessing_version = 'other';
  assert.equal(validateInferenceEvidence(wrongPreprocessing, expected), 'preprocessing_version_mismatch');
});
test('GeoJSON polygon coordinates must be valid, closed, scoped to the plot, and have sane area', () => {
  assert.equal(validatePolygonCollection(polygons, bounds, 1), null);
  const outside = structuredClone(polygons); outside.features[0].geometry.coordinates[0][0][0] = 9;
  assert.equal(validatePolygonCollection(outside, bounds, 1), 'geometry_outside_plot_bounds');
  const malformed = structuredClone(polygons); malformed.features[0].geometry.coordinates[0].pop();
  assert.equal(validatePolygonCollection(malformed, bounds, 1), 'geometry_ring_not_closed');
  const tooLarge = structuredClone(polygons); tooLarge.features[0].properties.area_m2 = 200000;
  assert.equal(validatePolygonCollection(tooLarge, bounds, 1), 'polygon_area_outside_tolerance');
});
test('public plain statuses never expose raw job state or evidence', () => {
  assert.equal(publicPlainStatus('queued'), 'checking');
  assert.equal(publicPlainStatus('completed', 'sent_back_to_agent'), 'needs_agent_visit');
  assert.equal(publicPlainStatus('completed', 'accepted'), 'done');
  assert.equal(publicPlainStatus('quarantined'), 'checking');
});
