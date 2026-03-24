import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CategoryType, Prisma } from "@prisma/client";
import { fromZonedTime } from "date-fns-tz";
import { randomUUID } from "crypto";
import { AuditService, type AuditActor } from "../audit/audit.service";
import { CacheService } from "../cache/cache.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTransactionDto } from "./dto/create-transaction.dto";
import { CreateTransferDto } from "./dto/create-transfer.dto";
import { UpdateTransactionDto } from "./dto/update-transaction.dto";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly cache: CacheService
  ) {}

  async list(
    organizationId: string,
    query: {
      from?: string;
      to?: string;
      accountId?: string;
      categoryId?: string;
      direction?: "income" | "expense";
      take?: number;
      skip?: number;
    }
  ) {
    const where: Prisma.TransactionWhereInput = {
      organizationId,
      deletedAt: null
    };
    if (query.from || query.to) {
      const org = await this.prisma.organization.findUnique({
        where: { id: organizationId },
        select: { timezone: true }
      });
      const tz = org?.timezone ?? "UTC";
      where.occurredAt = {};
      if (query.from) {
        where.occurredAt.gte = this.parseBoundary(query.from, "start", tz);
      }
      if (query.to) {
        where.occurredAt.lte = this.parseBoundary(query.to, "end", tz);
      }
    }
    if (query.accountId) {
      where.accountId = query.accountId;
    }
    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }
    if (query.direction === "income") {
      where.amountCents = { gt: 0 };
    } else if (query.direction === "expense") {
      where.amountCents = { lt: 0 };
    }
    return this.prisma.transaction.findMany({
      where,
      orderBy: { occurredAt: "desc" },
      take: query.take ?? 100,
      skip: query.skip ?? 0,
      include: { account: true, category: true }
    });
  }

  private parseBoundary(iso: string, edge: "start" | "end", tz: string): Date {
    if (DATE_ONLY.test(iso)) {
      const local =
        edge === "start" ? `${iso}T00:00:00` : `${iso}T23:59:59.999`;
      return fromZonedTime(local, tz);
    }
    return new Date(iso);
  }

  async create(organizationId: string, dto: CreateTransactionDto, actor: AuditActor) {
    if (dto.clientMutationId) {
      const existing = await this.prisma.transaction.findUnique({
        where: {
          organizationId_clientMutationId: {
            organizationId,
            clientMutationId: dto.clientMutationId
          }
        }
      });
      if (existing) {
        return existing;
      }
    }
    const row = await this.prisma.transaction.create({
      data: {
        organizationId,
        accountId: dto.accountId,
        categoryId: dto.categoryId,
        amountCents: dto.amountCents,
        currencyCode: dto.currencyCode ?? "BRL",
        occurredAt: new Date(dto.occurredAt),
        description: dto.description ?? "",
        reconciliationStatus: dto.reconciliationStatus ?? "PENDING",
        clientMutationId: dto.clientMutationId
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Transaction",
      entityId: row.id,
      action: "create",
      payloadBefore: null
    });
    await this.cache.bumpReportVersion(organizationId);
    return row;
  }

  async update(organizationId: string, id: string, dto: UpdateTransactionDto, actor: AuditActor) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException();
    }
    if (dto.version !== undefined && dto.version !== existing.version) {
      throw new ConflictException("Conflito de versão");
    }
    const row = await this.prisma.transaction.update({
      where: { id },
      data: {
        accountId: dto.accountId,
        categoryId: dto.categoryId === null ? null : dto.categoryId,
        amountCents: dto.amountCents,
        currencyCode: dto.currencyCode,
        occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : undefined,
        description: dto.description,
        reconciliationStatus: dto.reconciliationStatus,
        version: { increment: 1 }
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Transaction",
      entityId: id,
      action: "update",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    await this.cache.bumpReportVersion(organizationId);
    return row;
  }

  async remove(organizationId: string, id: string, actor: AuditActor) {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException();
    }
    const row = await this.prisma.transaction.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Transaction",
      entityId: id,
      action: "soft_delete",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    await this.cache.bumpReportVersion(organizationId);
    return row;
  }

  async createTransfer(organizationId: string, dto: CreateTransferDto, actor: AuditActor) {
    if (dto.fromAccountId === dto.toAccountId) {
      throw new ConflictException("Contas de origem e destino devem ser diferentes");
    }
    const [fromAcc, toAcc] = await Promise.all([
      this.prisma.account.findFirst({
        where: { id: dto.fromAccountId, organizationId, deletedAt: null }
      }),
      this.prisma.account.findFirst({
        where: { id: dto.toAccountId, organizationId, deletedAt: null }
      })
    ]);
    if (!fromAcc || !toAcc) {
      throw new NotFoundException("Conta inválida");
    }
    if (fromAcc.currencyCode !== toAcc.currencyCode) {
      throw new ConflictException("Transferências entre moedas diferentes não suportadas no MVP");
    }
    const transferId = randomUUID();
    const amount = Math.abs(dto.amountCents);
    const desc = dto.description ?? "Transferência";
    const occurredAt = new Date(dto.occurredAt);
    const [outTx, inTx] = await this.prisma.$transaction([
      this.prisma.transaction.create({
        data: {
          organizationId,
          accountId: dto.fromAccountId,
          categoryId: null,
          amountCents: -amount,
          currencyCode: fromAcc.currencyCode,
          occurredAt,
          description: desc,
          transferId,
          reconciliationStatus: "CLEARED"
        }
      }),
      this.prisma.transaction.create({
        data: {
          organizationId,
          accountId: dto.toAccountId,
          categoryId: null,
          amountCents: amount,
          currencyCode: toAcc.currencyCode,
          occurredAt,
          description: desc,
          transferId,
          reconciliationStatus: "CLEARED"
        }
      })
    ]);
    await this.audit.log(actor, {
      organizationId,
      entityType: "Transfer",
      entityId: transferId,
      action: "create",
      payloadBefore: { outId: outTx.id, inId: inTx.id } as Prisma.InputJsonValue
    });
    await this.cache.bumpReportVersion(organizationId);
    return { transferId, out: outTx, in: inTx };
  }

  /** Agregados para IA e dashboard (exclui transferências internas do resultado por categoria). */
  async summary(organizationId: string, fromIso: string, toIso: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { timezone: true }
    });
    const tz = org?.timezone ?? "UTC";
    const from = this.parseBoundary(fromIso, "start", tz);
    const to = this.parseBoundary(toIso, "end", tz);
    const rows = await this.prisma.transaction.findMany({
      where: {
        organizationId,
        deletedAt: null,
        occurredAt: { gte: from, lte: to },
        transferId: null
      },
      include: { category: true }
    });
    let totalIncomeCents = 0;
    let totalExpenseCents = 0;
    const byCategory: Record<string, { name: string; type: CategoryType; totalCents: number }> = {};
    for (const tx of rows) {
      if (!tx.category) {
        continue;
      }
      const key = tx.category.id;
      if (!byCategory[key]) {
        byCategory[key] = {
          name: tx.category.name,
          type: tx.category.type,
          totalCents: 0
        };
      }
      byCategory[key].totalCents += tx.amountCents;
      if (tx.category.type === CategoryType.INCOME) {
        totalIncomeCents += tx.amountCents;
      } else {
        totalExpenseCents += Math.abs(tx.amountCents);
      }
    }
    return {
      from: from.toISOString(),
      to: to.toISOString(),
      timezone: tz,
      totalIncomeCents,
      totalExpenseCents,
      netResultCents: totalIncomeCents - totalExpenseCents,
      byCategory: Object.values(byCategory)
    };
  }
}
