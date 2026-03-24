import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        themePreference: true,
        locale: true,
        platformSupport: true,
        createdAt: true
      }
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }

  async updateMe(
    userId: string,
    dto: { name?: string; themePreference?: string | null; locale?: string | null }
  ) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name,
        themePreference: dto.themePreference,
        locale: dto.locale
      },
      select: {
        id: true,
        email: true,
        name: true,
        themePreference: true,
        locale: true
      }
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      throw new ConflictException("Senha atual incorreta");
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    });
    return { ok: true };
  }
}
