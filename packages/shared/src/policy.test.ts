import test from 'node:test';
import assert from 'node:assert/strict';
import { authorize, canChangeRole } from './index.ts';

test('agent scope denies another agent farmers, tasks, and plots', () => {
  const agentA = { id: '01ARZ3NDEKTSV4RRFFQ69G5FAV', role: 'agent' as const, agentId: 'agent-a', communities: ['community-a'] };
  for (const entityType of ['farmer','task','plot']) {
    const agentBResource = { ownerAgentId: 'agent-b', communityId: 'community-b', containsPii: entityType === 'farmer', containsExactGeometry: entityType === 'plot' };
    assert.equal(authorize(agentA, 'read', agentBResource), false, `${entityType} read`);
    assert.equal(authorize(agentA, 'list', agentBResource), false, `${entityType} list`);
    assert.equal(authorize(agentA, 'update', agentBResource), false, `${entityType} update`);
  }
  assert.equal(authorize(agentA, 'read', { ownerAgentId: 'agent-b', communityId: 'community-a' }), false, 'another agent remains out of scope in a shared community');
});

test('agent cannot widen own role or community scope', () => {
  const agent = { id: 'agent-a-user', role: 'agent' as const, agentId: 'agent-a', communities: ['community-a'] };
  assert.equal(canChangeRole(agent, agent, 'hq_admin'), false);
  assert.equal(authorize(agent, 'read', { communityId: 'community-b' }), false);
});

test('aggregator sees only assigned lots and cannot read farmer PII pre-handoff', () => {
  const agg = { id: 'agg-user', role: 'aggregator' as const, assignedAggregatorId: 'agg-a' };
  assert.equal(authorize(agg, 'read', { assignedAggregatorId: 'agg-b' }), false);
  assert.equal(authorize(agg, 'read_pii', { assignedAggregatorId: 'agg-a', handedOff: false, containsPii: true }), false);
  assert.equal(authorize(agg, 'read_pii', { assignedAggregatorId: 'agg-a', handedOff: true, containsPii: true }), true);
  assert.equal(authorize(agg, 'read_geometry', { assignedAggregatorId: 'agg-a' }), false);
});

test('government viewer gets aggregate-only access', () => {
  const gov = { id: 'gov-user', role: 'gov_viewer' as const };
  assert.equal(authorize(gov, 'list', {}), true);
  assert.equal(authorize(gov, 'read', { containsPii: true }), false);
  assert.equal(authorize(gov, 'read', { containsExactGeometry: true }), false);
});

test('unauthenticated principals are denied', () => assert.equal(authorize(null, 'read', {}), false));
test('service principals require a named capability and cannot delete', () => {
  const service = { id: 'queue-worker', role: 'service' as const, serviceCapabilities: ['analysis:write'] };
  assert.equal(authorize(service, 'update', { serviceCapability: 'analysis:write' }), true);
  assert.equal(authorize(service, 'update', { serviceCapability: 'user:write' }), false);
  assert.equal(authorize(service, 'delete', { serviceCapability: 'analysis:write' }), false);
});
