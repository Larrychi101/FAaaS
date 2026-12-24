export type LocationLabel = 'centre' | 'boundary' | 'issue';
export type PolygonSource = 'not_measured' | 'walked_polygon' | 'model_polygon_reviewed' | 'combined_reviewed' | 'manual_estimate';

export function defaultLocationLabel(savedPins: number): LocationLabel {
  return savedPins === 0 ? 'centre' : 'boundary';
}

export function polygonSource(hasBoundaryTrack: boolean, hasGeoTiff: boolean, hasManualEstimate: boolean): PolygonSource {
  if (hasManualEstimate && !hasBoundaryTrack && !hasGeoTiff) return 'manual_estimate';
  if (hasBoundaryTrack && hasGeoTiff) return 'combined_reviewed';
  if (hasGeoTiff) return 'model_polygon_reviewed';
  if (hasBoundaryTrack) return 'walked_polygon';
  return 'not_measured';
}

export function walkedPolygon(track: unknown): { geojson: string; areaHa: number } | null {
  const value = typeof track === 'string' ? JSON.parse(track) : track as any;
  let points: number[][] | null = null;
  if (value?.type === 'LineString' && Array.isArray(value.coordinates)) points = value.coordinates;
  else if (value?.type === 'Polygon' && Array.isArray(value.coordinates?.[0])) points = value.coordinates[0];
  else if (Array.isArray(value)) points = value;
  if (!points || points.length < 3 || points.some(point => !Array.isArray(point) || point.length < 2 || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || point[0] < -180 || point[0] > 180 || point[1] < -90 || point[1] > 90)) return null;
  const ring = points.map(point => [Number(point[0]), Number(point[1])]);
  const first = ring[0], last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push([...first]);
  if (ring.length < 4) return null;
  const radius = 6371008.8;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i], [lon2, lat2] = ring[i + 1];
    sum += (lon2 - lon1) * Math.PI / 180 * (2 + Math.sin(lat1 * Math.PI / 180) + Math.sin(lat2 * Math.PI / 180));
  }
  const areaHa = Math.abs(sum * radius * radius / 2) / 10000;
  if (!Number.isFinite(areaHa) || areaHa <= 0) return null;
  return { geojson: JSON.stringify({ type: 'Polygon', coordinates: [ring] }), areaHa };
}

type Point = [number, number];
type Triangle = [Point, Point, Point];
type RingPart = { sign: 1 | -1; triangles: Triangle[] };

function signedArea(points: Point[]) {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    sum += a[0] * b[1] - b[0] * a[1];
  }
  return sum / 2;
}
function cross(a: Point, b: Point, c: Point) { return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); }
function pointInTriangle(p: Point, a: Point, b: Point, c: Point) {
  const x = cross(a,b,p), y = cross(b,c,p), z = cross(c,a,p);
  return x >= -1e-8 && y >= -1e-8 && z >= -1e-8;
}
function triangulate(input: Point[]): Triangle[] | null {
  const points = input.length > 1 && input[0][0] === input.at(-1)![0] && input[0][1] === input.at(-1)![1] ? input.slice(0,-1) : [...input];
  if (points.length < 3) return null;
  if (signedArea(points) < 0) points.reverse();
  const indexes = points.map((_,index) => index), result: Triangle[] = [];
  let guard = points.length * points.length;
  while (indexes.length > 3 && guard-- > 0) {
    let clipped = false;
    for (let i=0;i<indexes.length;i++) {
      const a=points[indexes[(i+indexes.length-1)%indexes.length]], b=points[indexes[i]], c=points[indexes[(i+1)%indexes.length]];
      if (cross(a,b,c) <= 1e-8) continue;
      if (indexes.some(index => { const p=points[index]; return p!==a && p!==b && p!==c && pointInTriangle(p,a,b,c); })) continue;
      result.push([a,b,c]); indexes.splice(i,1); clipped=true; break;
    }
    if (!clipped) return null;
  }
  if (indexes.length === 3) result.push([points[indexes[0]],points[indexes[1]],points[indexes[2]]]);
  return result;
}
function geometryRings(value: any): Array<{ coordinates: Point[]; sign: 1 | -1 }> | null {
  const output: Array<{ coordinates: Point[]; sign: 1 | -1 }> = [];
  if (typeof value === 'string') { try { value=JSON.parse(value); } catch { return null; } }
  const addPolygon = (rings: any) => {
    if (!Array.isArray(rings) || !rings.length) return false;
    for (let index=0;index<rings.length;index++) {
      const raw = rings[index];
      if (!Array.isArray(raw) || raw.length < 4 || raw.some((point: any) => !Array.isArray(point) || !Number.isFinite(point[0]) || !Number.isFinite(point[1]) || point[0] < -180 || point[0] > 180 || point[1] < -90 || point[1] > 90)) return false;
      const first=raw[0],last=raw.at(-1);
      if (first[0] !== last[0] || first[1] !== last[1]) return false;
      output.push({ coordinates: raw.map((point: any) => [Number(point[0]),Number(point[1])]), sign: index === 0 ? 1 : -1 });
    }
    return true;
  };
  const geometry = value?.type === 'Feature' ? value.geometry : value;
  if (geometry?.type === 'FeatureCollection') {
    for (const feature of geometry.features ?? []) {
      const parts=geometryRings(feature);
      if(!parts)return null;
      output.push(...parts);
    }
  } else if (geometry?.type === 'Polygon') {
    if (!addPolygon(geometry.coordinates)) return null;
  } else if (geometry?.type === 'MultiPolygon') {
    if (!Array.isArray(geometry.coordinates) || !geometry.coordinates.length || geometry.coordinates.some((rings: any) => !addPolygon(rings))) return null;
  } else return null;
  return output.length ? output : null;
}
function clipConvex(subject: Point[], clip: Point[]): Point[] {
  let output = subject;
  for (let edge=0;edge<clip.length && output.length;edge++) {
    const a=clip[edge],b=clip[(edge+1)%clip.length],input=output; output=[];
    const inside=(p:Point)=>cross(a,b,p)>=-1e-7;
    const intersection=(p:Point,q:Point):Point=>{
      const rx=q[0]-p[0],ry=q[1]-p[1],sx=b[0]-a[0],sy=b[1]-a[1];
      const denominator=rx*sy-ry*sx;
      if (Math.abs(denominator)<1e-12) return q;
      const t=((a[0]-p[0])*sy-(a[1]-p[1])*sx)/denominator;
      return [p[0]+t*rx,p[1]+t*ry];
    };
    for (let i=0;i<input.length;i++) {
      const current=input[i],previous=input[(i+input.length-1)%input.length],ci=inside(current),pi=inside(previous);
      if(ci){if(!pi)output.push(intersection(previous,current));output.push(current);}else if(pi)output.push(intersection(previous,current));
    }
  }
  return output;
}
function triangleIntersectionArea(a: Triangle,b: Triangle) {
  const clipped=clipConvex([...a],[...b]);
  return clipped.length < 3 ? 0 : Math.abs(signedArea(clipped));
}

/** Intersection area in square metres for valid Polygon/MultiPolygon GeoJSON. */
export function polygonIntersectionAreaM2(first: unknown, second: unknown): number | null {
  const left=geometryRings(first),right=geometryRings(second);
  if(!left||!right)return null;
  const latitudes=[...left,...right].flatMap(ring=>ring.coordinates.map(point=>point[1]));
  const centerLat=latitudes.reduce((sum,value)=>sum+value,0)/latitudes.length;
  const radius=6371008.8,cosine=Math.cos(centerLat*Math.PI/180);
  const project=(point:Point):Point=>[radius*point[0]*Math.PI/180*cosine,radius*point[1]*Math.PI/180];
  const triangulateParts=(parts:typeof left)=>parts.map(part=>({sign:part.sign,triangles:triangulate(part.coordinates.map(project))}));
  const a=triangulateParts(left),b=triangulateParts(right);
  if(a.some(part=>!part.triangles)||b.some(part=>!part.triangles))return null;
  const triangleCount=(parts:typeof a)=>parts.reduce((sum,part)=>sum+part.triangles!.length,0);
  const leftCount=triangleCount(a),rightCount=triangleCount(b);
  if(leftCount>50000||rightCount>50000||leftCount*rightCount>2000000)return null;
  let area=0;
  for(const x of a) for(const y of b) for(const ta of x.triangles!) for(const tb of y.triangles!) {
    const minAx=Math.min(...ta.map(p=>p[0])),maxAx=Math.max(...ta.map(p=>p[0])),minAy=Math.min(...ta.map(p=>p[1])),maxAy=Math.max(...ta.map(p=>p[1]));
    const minBx=Math.min(...tb.map(p=>p[0])),maxBx=Math.max(...tb.map(p=>p[0])),minBy=Math.min(...tb.map(p=>p[1])),maxBy=Math.max(...tb.map(p=>p[1]));
    if(maxAx<minBx||maxBx<minAx||maxAy<minBy||maxBy<minAy)continue;
    area += x.sign*y.sign*triangleIntersectionArea(ta,tb);
  }
  return Number.isFinite(area) ? Math.max(0,area) : null;
}

export type PolygonAgreementMetrics = {
  model_area_m2: number;
  walked_boundary_area_m2: number;
  intersection_area_m2: number;
  union_area_m2: number;
  intersection_over_union: number;
  model_containment_ratio: number;
  walked_boundary_containment_ratio: number;
  area_ratio: number;
};

/** Compute comparable projected areas for both polygon sets in one local metric plane. */
export function polygonAgreementMetricsM2(model: unknown, walked: unknown): PolygonAgreementMetrics | null {
  const left=geometryRings(model),right=geometryRings(walked);
  if(!left||!right)return null;
  const all=[...left,...right];
  const latitudes=all.flatMap(ring=>ring.coordinates.map(point=>point[1]));
  const centerLat=latitudes.reduce((sum,value)=>sum+value,0)/latitudes.length;
  const radius=6371008.8,cosine=Math.cos(centerLat*Math.PI/180);
  const project=(point:Point):Point=>[radius*point[0]*Math.PI/180*cosine,radius*point[1]*Math.PI/180];
  const area=(parts:typeof left)=>parts.reduce((sum,part)=>sum+part.sign*Math.abs(signedArea(part.coordinates.map(project))),0);
  const modelAreaM2=area(left),walkedAreaM2=area(right),intersectionAreaM2=polygonIntersectionAreaM2(model,walked);
  if(intersectionAreaM2===null||modelAreaM2<=0||walkedAreaM2<=0)return null;
  const unionAreaM2=modelAreaM2+walkedAreaM2-intersectionAreaM2;
  if(unionAreaM2<=0)return null;
  return {
    model_area_m2:modelAreaM2,walked_boundary_area_m2:walkedAreaM2,intersection_area_m2:intersectionAreaM2,union_area_m2:unionAreaM2,
    intersection_over_union:intersectionAreaM2/unionAreaM2,
    model_containment_ratio:intersectionAreaM2/modelAreaM2,
    walked_boundary_containment_ratio:intersectionAreaM2/walkedAreaM2,
    area_ratio:Math.min(modelAreaM2,walkedAreaM2)/Math.max(modelAreaM2,walkedAreaM2)
  };
}
