import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  BadRequestException
} from "@nestjs/common";
import type { Request } from "express";
import { PrismaService } from "../../prisma/prisma.service";

const HEADER = "x-organization-id";

@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const userId = req.user?.id;
    if (!userId) {
      throw new ForbiddenException();
    }
    const raw = req.headers[HEADER] ?? req.headers["X-Organization-Id".toLowerCase()];
    const organizationId = Array.isArray(raw) ? raw[0] : raw;
    if (!organizationId || typeof organizationId !== "string") {
      throw new BadRequestException(`Cabeçalho ${HEADER} é obrigatório`);
    }
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId, userId }
      }
    });
    if (!membership) {
      throw new ForbiddenException("Sem acesso a esta organização");
    }
    req.organizationId = organizationId;
    req.membershipRole = membership.role;
    return true;
  }
}
