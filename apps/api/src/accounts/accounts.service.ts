import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { AuditActor } from "../audit/audit.service";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";

@Injectable()
export class AccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  list(organizationId: string) {
    return this.prisma.account.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { name: "asc" }
    });
  }

  async create(organizationId: string, dto: CreateAccountDto, actor: AuditActor) {
    const row = await this.prisma.account.create({
      data: {
        organizationId,
        name: dto.name,
        type: dto.type ?? "CHECKING",
        currencyCode: dto.currencyCode ?? "BRL",
        openingBalanceCents: dto.openingBalanceCents ?? 0,
        openingBalanceAt: dto.openingBalanceAt ? new Date(dto.openingBalanceAt) : null
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Account",
      entityId: row.id,
      action: "create",
      payloadBefore: null
    });
    return row;
  }

  async update(organizationId: string, id: string, dto: UpdateAccountDto, actor: AuditActor) {
    const existing = await this.prisma.account.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException("Conta não encontrada");
    }
    if (dto.version !== undefined && dto.version !== existing.version) {
      throw new ConflictException("Conflito de versão; atualize e tente novamente");
    }
    const row = await this.prisma.account.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type,
        currencyCode: dto.currencyCode,
        openingBalanceCents: dto.openingBalanceCents,
        openingBalanceAt: dto.openingBalanceAt ? new Date(dto.openingBalanceAt) : undefined,
        version: { increment: 1 }
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Account",
      entityId: id,
      action: "update",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    return row;
  }

  async remove(organizationId: string, id: string, actor: AuditActor) {
    const existing = await this.prisma.account.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException();
    }
    const row = await this.prisma.account.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Account",
      entityId: id,
      action: "soft_delete",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    return row;
  }
}
