import { Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import type { AuditActor } from "../audit/audit.service";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AttachmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async registerUploadIntent(
    organizationId: string,
    dto: {
      transactionId: string;
      fileName: string;
      mimeType: string;
      sizeBytes: number;
    },
    actor: AuditActor
  ) {
    const tx = await this.prisma.transaction.findFirst({
      where: { id: dto.transactionId, organizationId, deletedAt: null }
    });
    if (!tx) {
      throw new NotFoundException("Lançamento não encontrado");
    }
    const id = randomUUID();
    const storagePath = `tenants/${organizationId}/attachments/${dto.transactionId}/${id}-${dto.fileName}`;
    const row = await this.prisma.transactionAttachment.create({
      data: {
        id,
        organizationId,
        transactionId: dto.transactionId,
        storagePath,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "TransactionAttachment",
      entityId: row.id,
      action: "register_upload",
      payloadBefore: null
    });
    const bucket = process.env.GCS_BUCKET ?? "local-dev-bucket";
    return {
      attachmentId: row.id,
      storagePath: row.storagePath,
      bucket,
      uploadUrl: `https://storage.googleapis.com/${bucket}/${storagePath}?X-Goog-Algorithm=GOOG4-RSA-SHA256&stub=1`,
      devNote:
        "URL de exemplo; em produção usar signed URL resumable (GCS). Tamanho máximo validar na API antes do upload."
    };
  }

  listForTransaction(organizationId: string, transactionId: string) {
    return this.prisma.transactionAttachment.findMany({
      where: { organizationId, transactionId },
      orderBy: { createdAt: "desc" }
    });
  }
}
