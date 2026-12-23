export const GREENSCAPE_CLASS_NAMES = [
  'other', 'tall_vegetation', 'grassland', 'cropland', 'built_up', 'bare_ground', 'water'
] as const;

export type PlotBounds = { minX: number; minY: number; maxX: number; maxY: number };

export function plotBounds(geometry: any): PlotBounds | null {
  const coordinates: number[][] = [];
  const walk = (value: any) => {
    if (!Array.isArray(value)) return;
    if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      coordinates.push(value as number[]);
      return;
    }
    for (const child of value) walk(child);
  };
  walk(geometry?.coordinates);
  if (geometry?.type !== 'Polygon' && geometry?.type !== 'MultiPolygon') return null;
  if (coordinates.length < 4 || coordinates.some(point => !Number.isFinite(point[0]) || !Number.isFinite(point[1]))) return null;
  return {
    minX: Math.min(...coordinates.map(point => point[0])), minY: Math.min(...coordinates.map(point => point[1])),
    maxX: Math.max(...coordinates.map(point => point[0])), maxY: Math.max(...coordinates.map(point => point[1]))
  };
}

export function validatePolygonCollection(value: any, bounds: PlotBounds | null, claimedAreaHa?: number): string | null {
  if (value?.type !== 'FeatureCollection' || !Array.isArray(value.features) || !value.metadata || value.metadata.coordinate_system !== 'OGC:CRS84') return 'geometry_schema_invalid';
  if (!bounds) return 'plot_geometry_invalid';
  const tolerance = 0.0001;
  let polygonAreaM2 = 0;
  for (const feature of value.features) {
    const geometry = feature?.geometry;
    if (feature?.type !== 'Feature' || !geometry || !['Polygon', 'MultiPolygon'].includes(geometry.type)) return 'geometry_type_invalid';
    const className = feature.properties?.class_name ?? feature.properties?.class;
    if (typeof className !== 'string' || !GREENSCAPE_CLASS_NAMES.includes(className as any)) return 'polygon_class_invalid';
    const areaM2 = feature.properties?.area_m2;
    if (!Number.isFinite(areaM2) || areaM2 <= 0) return 'polygon_area_invalid';
    polygonAreaM2 += areaM2;
    const coordinates: number[][] = [];
    const walk = (item: any) => {
      if (!Array.isArray(item)) return;
      if (item.length >= 2 && typeof item[0] === 'number' && typeof item[1] === 'number') {
        coordinates.push(item as number[]);
        return;
      }
      for (const child of item) walk(child);
    };
    walk(geometry.coordinates);
    if (coordinates.length < 4 || coordinates.some(([lng, lat]) => !Number.isFinite(lng) || !Number.isFinite(lat) || lng < -180 || lng > 180 || lat < -90 || lat > 90)) return 'geometry_coordinates_invalid';
    if (coordinates.some(([lng, lat]) => lng < bounds.minX - tolerance || lng > bounds.maxX + tolerance || lat < bounds.minY - tolerance || lat > bounds.maxY + tolerance)) return 'geometry_outside_plot_bounds';
    const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat(1);
    for (const ring of rings) {
      if (!Array.isArray(ring) || ring.length < 4) return 'geometry_ring_invalid';
      const first = ring[0], last = ring[ring.length - 1];
      if (!Array.isArray(first) || !Array.isArray(last) || first[0] !== last[0] || first[1] !== last[1]) return 'geometry_ring_not_closed';
    }
  }
  if (typeof claimedAreaHa === 'number' && Number.isFinite(claimedAreaHa) && polygonAreaM2 > (claimedAreaHa * 2 + 0.5) * 10000) return 'polygon_area_outside_tolerance';
  return null;
}

export function validateInferenceEvidence(result: any, expected: {
  jobId: string; plotId: string; farmerId: string; imageryHash: string; modelVersion: string; preprocessingVersion: string; checkpointHash: string;
}): string | null {
  const evidence = result?.evidence;
  if (!result || typeof result !== 'object' || !evidence || typeof evidence !== 'object') return 'response_schema_invalid';
  if (result.job_id !== expected.jobId || evidence.job_id !== expected.jobId) return 'job_id_mismatch';
  if (result.plot_id !== expected.plotId || evidence.plot_id !== expected.plotId) return 'plot_id_mismatch';
  if (result.farmer_id !== expected.farmerId || evidence.farmer_id !== expected.farmerId) return 'farmer_id_mismatch';
  if (result.imagery_hash !== expected.imageryHash || evidence.imagery_hash !== expected.imageryHash) return 'imagery_hash_mismatch';
  if (result.model_version !== expected.modelVersion || evidence.model_version !== expected.modelVersion) return 'model_version_mismatch';
  if (result.preprocessing_version !== expected.preprocessingVersion || evidence.preprocessing_version !== expected.preprocessingVersion) return 'preprocessing_version_mismatch';
  if (result.checkpoint_sha256 !== expected.checkpointHash || evidence.checkpoint_sha256 !== expected.checkpointHash) return 'checkpoint_hash_mismatch';
  if (!Number.isFinite(evidence.analysed_area_ha) || evidence.analysed_area_ha <= 0) return 'analysed_area_invalid';
  if (!Number.isFinite(evidence.claimed_area_ha) || evidence.claimed_area_ha <= 0 || !Number.isFinite(evidence.area_variance_pct)) return 'area_summary_invalid';
  if (evidence.analysed_area_ha > evidence.claimed_area_ha * 2 + 0.5) return 'analysed_area_outside_tolerance';
  if (!evidence.class_summary || typeof evidence.class_summary !== 'object' || Array.isArray(evidence.class_summary)) return 'class_summary_invalid';
  const names = Object.keys(evidence.class_summary).sort();
  if (names.join('|') !== [...GREENSCAPE_CLASS_NAMES].sort().join('|')) return 'class_names_invalid';
  let shareTotal = 0;
  let classAreaTotal = 0;
  for (const name of GREENSCAPE_CLASS_NAMES) {
    const row = evidence.class_summary[name];
    if (!row || !Number.isFinite(row.share) || row.share < 0 || row.share > 1 || !Number.isFinite(row.area_ha) || row.area_ha < 0 || !Number.isInteger(row.pixel_count) || row.pixel_count < 0) return 'class_values_invalid';
    if (row.mean_confidence !== null && (!Number.isFinite(row.mean_confidence) || row.mean_confidence < 0 || row.mean_confidence > 1)) return 'confidence_invalid';
    shareTotal += row.share;
    classAreaTotal += row.area_ha;
  }
  if (Math.abs(shareTotal - 1) > 0.02) return 'class_percentages_sum_invalid';
  if (Math.abs(classAreaTotal - evidence.analysed_area_ha) > Math.max(0.02, evidence.analysed_area_ha * 0.02)) return 'class_area_sum_invalid';
  if (!Array.isArray(evidence.flags) || !evidence.artifacts || typeof evidence.artifacts !== 'object') return 'response_schema_invalid';
  if (typeof evidence.artifacts.polygons_geojson !== 'string' || !evidence.artifacts.polygons_geojson) return 'polygon_artifact_missing';
  return null;
}

export function publicPlainStatus(status: string, reviewState?: string): string {
  if (status === 'quarantined') return 'checking';
  if (reviewState === 'sent_back_to_agent') return 'needs_agent_visit';
  if (reviewState === 'accepted' || reviewState === 'closed') return 'done';
  if (status === 'completed') return 'checking';
  if (status === 'failed') return 'checking';
  return 'checking';
}
