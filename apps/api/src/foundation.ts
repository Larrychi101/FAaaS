export type MutationContext = { actorUserId: string; action: string; entityType: string; entityId: string; requestId: string; reasonCode?: string; purpose?: string; beforeHash?: string; afterHash?: string; eventType: string; payloadRef: string; createdAt: string; auditId: string; outboxId: string };

/** D1 batch is a transaction: business mutation, audit row, and outbox row commit together or roll back together. */
export function auditedMutation(db: D1Database, mutation: D1PreparedStatement, ctx: MutationContext): D1PreparedStatement[] {
  return [
    mutation,
    db.prepare('INSERT INTO audit_events(id,actor_user_id,action,entity_type,entity_id,before_hash,after_hash,reason_code,purpose,request_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .bind(ctx.auditId, ctx.actorUserId, ctx.action, ctx.entityType, ctx.entityId, ctx.beforeHash ?? null, ctx.afterHash ?? null, ctx.reasonCode ?? null, ctx.purpose ?? null, ctx.requestId, ctx.createdAt),
    db.prepare('INSERT INTO outbox(id,event_type,entity_type,entity_id,payload_ref,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)')
      .bind(ctx.outboxId, ctx.eventType, ctx.entityType, ctx.entityId, ctx.payloadRef, 'pending', ctx.createdAt, ctx.createdAt)
  ];
}

export type IdempotencyRecord = { principalId: string; keyHash: string; requestHash: string; responseStatus: number; responseBody: string; expiresAt: string; id: string; createdAt: string };
export function idempotencyInsert(db: D1Database, record: IdempotencyRecord): D1PreparedStatement {
  return db.prepare('INSERT INTO idempotency_keys(id,principal_id,key_hash,request_hash,response_status,response_body,expires_at,created_at) VALUES(?,?,?,?,?,?,?,?)')
    .bind(record.id, record.principalId, record.keyHash, record.requestHash, record.responseStatus, record.responseBody, record.expiresAt, record.createdAt);
}

export function sensitiveReadAudit(db: D1Database, input: { auditId: string; actorUserId: string; entityType: string; entityId: string; requestId: string; purpose: string; createdAt: string }): D1PreparedStatement {
  return db.prepare("INSERT INTO audit_events(id,actor_user_id,action,entity_type,entity_id,purpose,request_id,created_at) VALUES(?,?,'sensitive.read',?,?,?,?,?)")
    .bind(input.auditId, input.actorUserId, input.entityType, input.entityId, input.purpose, input.requestId, input.createdAt);
}

export function assertIfMatch(header: string | undefined, currentVersion: number): 'ok' | 'missing' | 'mismatch' {
  if (!header) return 'missing';
  const parsed = /^"(\d+)"$/.exec(header);
  return parsed && Number(parsed[1]) === currentVersion ? 'ok' : 'mismatch';
}
