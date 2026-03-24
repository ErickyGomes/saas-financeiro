import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

export type AuditActor = {
  userId: string;
  impersonatorUserId?: string;
};

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(
    actor: AuditActor,
    params: {
      organizationId: string | null;
      entityType: string;
      entityId: string;
      action: string;
      payloadBefore?: Prisma.InputJsonValue | null;
    }
  ) {
    const actorUserId = actor.impersonatorUserId ?? actor.userId;
    const payloadBefore =
      params.payloadBefore === undefined
        ? undefined
        : (params.payloadBefore as Prisma.InputJsonValue);
    return this.prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        actorUserId,
        impersonatorUserId: actor.impersonatorUserId ?? null,
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        ...(payloadBefore !== undefined ? { payloadBefore } : {})
      }
    });
  }
}
