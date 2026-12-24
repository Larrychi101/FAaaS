import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultLocationLabel, polygonIntersectionAreaM2, walkedPolygon } from './field-workflow.ts';

test('location labels default CENTRE then BOUNDARY and ISSUE is never a default', () => {
  assert.equal(defaultLocationLabel(0), 'centre');
  assert.equal(defaultLocationLabel(1), 'boundary');
  assert.equal(defaultLocationLabel(2), 'boundary');
});

const polygon = (west:number,south:number,east:number,north:number) => ({ type:'Polygon',coordinates:[[[west,south],[east,south],[east,north],[west,north],[west,south]]] });

test('walked polygon intersects an overlapping model polygon and reports square metres', () => {
  const walked=walkedPolygon(polygon(0,0,1,1));
  assert.ok(walked);
  const overlap=polygonIntersectionAreaM2(walked.geojson,polygon(0.5,0,1.5,1));
  assert.ok(overlap && overlap > 0);
  const equalArea=polygonIntersectionAreaM2(walked.geojson,polygon(0,0,1,1));
  assert.ok(equalArea && overlap / equalArea > 0.49 && overlap / equalArea < 0.51);
});

test('disjoint polygons have zero overlap and invalid/open polygons cannot be compared', () => {
  const walked=walkedPolygon(polygon(0,0,1,1));
  assert.ok(walked);
  assert.equal(polygonIntersectionAreaM2(walked.geojson,polygon(2,2,3,3)),0);
  assert.equal(polygonIntersectionAreaM2(walked.geojson,{type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,1]]]}),null);
});
