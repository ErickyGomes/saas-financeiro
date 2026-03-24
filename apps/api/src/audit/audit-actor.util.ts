import type { AuditActor } from "./audit.service";

export function toAuditActor(user: { id: string; impersonatorId?: string }): AuditActor {
  return {
    userId: user.id,
    impersonatorUserId: user.impersonatorId
  };
}
