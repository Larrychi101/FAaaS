export const ROLES = ['farmer', 'agent', 'hq_ops', 'hq_admin', 'aggregator', 'gov_viewer', 'service'] as const;
export type Role = typeof ROLES[number];
export type Principal = { id: string; role: Role; agentId?: string; communities?: readonly string[]; assignedAggregatorId?: string; serviceCapabilities?: readonly string[] };
export type ScopeResource = { ownerAgentId?: string; communityId?: string; assignedAggregatorId?: string; handedOff?: boolean; containsPii?: boolean; containsExactGeometry?: boolean; serviceCapability?: string };
export type Action = 'read' | 'list' | 'create' | 'update' | 'delete' | 'read_pii' | 'read_geometry';
export type Problem = { type: string; title: string; status: number; detail?: string; instance?: string; code: string; request_id: string };
export const PROBLEM_CODES = {
  badRequest: 'request.invalid', unauthorized: 'auth.required', forbidden: 'auth.forbidden', notFound: 'resource.not_found',
  conflict: 'resource.conflict', precondition: 'request.precondition_failed', idempotencyConflict: 'request.idempotency_conflict',
  rateLimited: 'auth.rate_limited', internal: 'internal.error'
} as const;

export function authorize(principal: Principal | null, action: Action, resource: ScopeResource = {}): boolean {
  if (!principal) return false;
  if (principal.role === 'service') return Boolean(resource.serviceCapability && principal.serviceCapabilities?.includes(resource.serviceCapability) && action !== 'delete');
  if (principal.role === 'gov_viewer') return action === 'list' || action === 'read' ? !resource.containsPii && !resource.containsExactGeometry : false;
  if (principal.role === 'aggregator') {
    const assigned = resource.assignedAggregatorId === principal.assignedAggregatorId && Boolean(principal.assignedAggregatorId);
    if (action === 'read_pii') return assigned && resource.handedOff === true;
    if (action === 'read_geometry') return false;
    return ['read', 'list', 'update'].includes(action) && assigned;
  }
  if (principal.role === 'agent') {
    const hasAssignedOwner = typeof resource.ownerAgentId === 'string';
    const agentOwns = Boolean(principal.agentId) && hasAssignedOwner && resource.ownerAgentId === principal.agentId;
    const communityOwns = !hasAssignedOwner && Boolean(resource.communityId && principal.communities?.includes(resource.communityId));
    if (action === 'read_pii' || action === 'read_geometry') return agentOwns || communityOwns;
    return (['read', 'list', 'update', 'create'].includes(action)) && (agentOwns || communityOwns);
  }
  if (principal.role === 'hq_ops' || principal.role === 'hq_admin') return action !== 'delete';
  return false;
}

export function canChangeRole(actor: Principal, target: Principal, nextRole: Role): boolean {
  return actor.role === 'hq_admin' && target.id !== actor.id && nextRole !== 'service';
}

export type PolygonCoordinates = number[][][];
export type MultiPolygonCoordinates = number[][][][];
export type SatelliteCheckRequest = { geometry: { type: 'Polygon'; coordinates: PolygonCoordinates } | { type: 'MultiPolygon'; coordinates: MultiPolygonCoordinates }; from: string; to: string; source: 'sentinel-2'; cloudCoverMax?: number };
export type SatelliteCheckResult = { status: 'unavailable' | 'pending' | 'complete' | 'failed'; meanNdvi?: number; source: 'sentinel-2'; observedAt?: string; errorCode?: string };
export interface SatelliteCheckProvider { check(request: SatelliteCheckRequest): Promise<SatelliteCheckResult> }
export type OtpMessage = { phoneE164: string; code: string; expiresAt: string };
export interface OtpDeliveryProvider { send(message: OtpMessage): Promise<{ providerMessageId?: string }> }
export interface MfaProvider { verify(userId: string, challenge: string): Promise<boolean> }

export const PILOT_SCOPE = { state: 'Abia', lga: 'Ikwuano', crops: ['rice', 'cassava'] as const };
export const GREENSCAPE = {
  modelVersion: 'greenscape-champion-epoch6-tta-bias-v1',
  checkpointSha256: '0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413',
  classes: ['other', 'tall_vegetation', 'grassland', 'cropland', 'built_up', 'bare_ground', 'water'] as const
} as const;
