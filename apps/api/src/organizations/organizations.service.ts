import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { MemberRole } from "@prisma/client";
import { randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listForUser(userId: string) {
    const rows = await this.prisma.organizationMember.findMany({
      where: { userId },
      include: { organization: true }
    });
    return rows.map((r) => ({
      id: r.organization.id,
      name: r.organization.name,
      timezone: r.organization.timezone,
      currencyDefault: r.organization.currencyDefault,
      role: r.role
    }));
  }

  async getCurrent(userId: string, organizationId: string) {
    const membership = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
      include: { organization: true }
    });
    if (!membership) {
      throw new NotFoundException();
    }
    return {
      id: membership.organization.id,
      name: membership.organization.name,
      timezone: membership.organization.timezone,
      currencyDefault: membership.organization.currencyDefault,
      role: membership.role
    };
  }

  async updateSettings(
    organizationId: string,
    dto: { name?: string; timezone?: string }
  ) {
    return this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        name: dto.name,
        timezone: dto.timezone
      }
    });
  }

  async listMembers(organizationId: string) {
    const rows = await this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: {
        user: { select: { id: true, email: true, name: true } }
      },
      orderBy: { createdAt: "asc" }
    });
    return rows.map((r) => ({
      id: r.id,
      role: r.role,
      createdAt: r.createdAt,
      user: r.user
    }));
  }

  async createInvite(organizationId: string, email: string, role: MemberRole = "VIEWER") {
    const normalized = email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email: normalized } });
    if (existingUser) {
      const mem = await this.prisma.organizationMember.findUnique({
        where: {
          organizationId_userId: { organizationId, userId: existingUser.id }
        }
      });
      if (mem) {
        throw new ConflictException("Utilizador já é membro");
      }
    }
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const invite = await this.prisma.organizationInvite.upsert({
      where: {
        organizationId_email: { organizationId, email: normalized }
      },
      create: {
        organizationId,
        email: normalized,
        role,
        token,
        expiresAt
      },
      update: {
        role,
        token,
        expiresAt,
        acceptedAt: null
      }
    });
    return {
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      token: invite.token,
      devNote:
        "Convite por e-mail ainda não enviado (stub). Guarde o token para testes ou integre Resend/SendGrid."
    };
  }

  async removeMember(organizationId: string, memberId: string) {
    const row = await this.prisma.organizationMember.findFirst({
      where: { id: memberId, organizationId }
    });
    if (!row) {
      throw new NotFoundException();
    }
    await this.prisma.organizationMember.delete({ where: { id: memberId } });
    return { ok: true };
  }

  async acceptInvite(userId: string, token: string) {
    const invite = await this.prisma.organizationInvite.findUnique({
      where: { token }
    });
    if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
      throw new BadRequestException("Convite inválido ou expirado");
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new BadRequestException("Este convite não corresponde ao seu e-mail");
    }
    await this.prisma.$transaction([
      this.prisma.organizationMember.upsert({
        where: {
          organizationId_userId: { organizationId: invite.organizationId, userId }
        },
        create: {
          organizationId: invite.organizationId,
          userId,
          role: invite.role
        },
        update: { role: invite.role }
      }),
      this.prisma.organizationInvite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() }
      })
    ]);
    return { organizationId: invite.organizationId, ok: true };
  }
}
