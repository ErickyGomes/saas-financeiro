import { Injectable } from "@nestjs/common";
import type { AuditActor } from "../audit/audit.service";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";

/** Stub de pipeline: regista job PENDING (worker + DLQ numa fase posterior). */
@Injectable()
export class ImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async createJob(
    organizationId: string,
    dto: { storagePath: string; format?: string },
    actor: AuditActor
  ) {
    if (dto.format?.toUpperCase() === "OFX") {
      // Com parser OFX real: validar CURSYM do ficheiro vs `Organization.currencyDefault` (docs/MVP_MOEDA.md).
    }
    const job = await this.prisma.importJob.create({
      data: {
        organizationId,
        storagePath: dto.storagePath,
        format: dto.format ?? "CSV",
        status: "PENDING"
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "ImportJob",
      entityId: job.id,
      action: "enqueue",
      payloadBefore: null
    });
    return {
      ...job,
      devNote:
        "Worker com stream parse, Ollama conc 1–2 e DLQ ainda não ligados; use este registo para UI de estado."
    };
  }

  listJobs(organizationId: string) {
    return this.prisma.importJob.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }

  async getJob(organizationId: string, id: string) {
    return this.prisma.importJob.findFirst({
      where: { id, organizationId }
    });
  }
}
