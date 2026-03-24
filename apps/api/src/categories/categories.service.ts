import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { AuditActor } from "../audit/audit.service";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  list(organizationId: string) {
    return this.prisma.category.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { name: "asc" }
    });
  }

  async create(organizationId: string, dto: CreateCategoryDto, actor: AuditActor) {
    const row = await this.prisma.category.create({
      data: {
        organizationId,
        name: dto.name,
        type: dto.type,
        color: dto.color
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Category",
      entityId: row.id,
      action: "create",
      payloadBefore: null
    });
    return row;
  }

  async update(organizationId: string, id: string, dto: UpdateCategoryDto, actor: AuditActor) {
    const existing = await this.prisma.category.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException();
    }
    const row = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type,
        color: dto.color
      }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Category",
      entityId: id,
      action: "update",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    return row;
  }

  async remove(organizationId: string, id: string, actor: AuditActor) {
    const existing = await this.prisma.category.findFirst({
      where: { id, organizationId, deletedAt: null }
    });
    if (!existing) {
      throw new NotFoundException();
    }
    const row = await this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
    await this.audit.log(actor, {
      organizationId,
      entityType: "Category",
      entityId: id,
      action: "soft_delete",
      payloadBefore: existing as unknown as Prisma.InputJsonValue
    });
    return row;
  }
}
