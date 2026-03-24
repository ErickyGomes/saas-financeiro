import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { JwtPayload } from "./jwt.strategy";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException("Email já registado");
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name
      }
    });
    const org = await this.prisma.organization.create({
      data: {
        name: "A minha organização",
        members: {
          create: { userId: user.id, role: "ADMIN" }
        }
      }
    });
    return { user: this.sanitizeUser(user), organizationId: org.id, token: this.sign(user.id, user.email) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException("Credenciais inválidas");
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Credenciais inválidas");
    }
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" }
    });
    return {
      user: this.sanitizeUser(user),
      organizationId: membership?.organizationId ?? null,
      token: this.sign(user.id, user.email)
    };
  }

  sign(userId: string, email: string) {
    const payload: JwtPayload = { sub: userId, email };
    return this.jwt.sign(payload);
  }

  /** Personificação: JWT com `sub` = utilizador alvo e `imp` = suporte plataforma. */
  async impersonate(
    actorId: string,
    dto: { userId: string; organizationId: string }
  ) {
    const actor = await this.prisma.user.findUnique({ where: { id: actorId } });
    if (!actor?.platformSupport) {
      throw new ForbiddenException("Personificação não autorizada");
    }
    const membership = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId: dto.organizationId, userId: dto.userId }
      }
    });
    if (!membership) {
      throw new ForbiddenException("Utilizador não pertence a esta organização");
    }
    const target = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!target) {
      throw new NotFoundException();
    }
    const payload: JwtPayload = { sub: target.id, email: target.email, imp: actorId };
    return {
      token: this.jwt.sign(payload),
      user: this.sanitizeUser(target),
      organizationId: dto.organizationId
    };
  }

  private sanitizeUser(user: { id: string; email: string; name: string | null }) {
    return { id: user.id, email: user.email, name: user.name };
  }
}
