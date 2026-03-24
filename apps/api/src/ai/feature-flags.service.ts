import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FeatureFlagsService {
  constructor(private readonly prisma: PrismaService) {}

  async isEnabled(key: string, organizationId?: string): Promise<boolean> {
    if (key === "ai" && process.env.AI_KILL_SWITCH === "1") {
      return false;
    }
    if (organizationId) {
      const ov = await this.prisma.organizationFeatureOverride.findUnique({
        where: {
          organizationId_flagKey: { organizationId, flagKey: key }
        }
      });
      if (ov) {
        return ov.enabled;
      }
    }
    const row = await this.prisma.featureFlag.findUnique({ where: { key } });
    return row?.enabled ?? true;
  }

  /** Lista para o cliente Next (sem segredos). */
  async listForOrganization(organizationId: string) {
    const global = await this.prisma.featureFlag.findMany();
    const overrides = await this.prisma.organizationFeatureOverride.findMany({
      where: { organizationId }
    });
    const ovMap = new Map(overrides.map((o) => [o.flagKey, o.enabled]));
    return global.map((g) => ({
      key: g.key,
      enabled: ovMap.has(g.key) ? ovMap.get(g.key)! : g.enabled
    }));
  }
}
