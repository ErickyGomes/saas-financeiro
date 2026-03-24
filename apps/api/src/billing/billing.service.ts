import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  async planForOrganization(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, name: true, createdAt: true }
    });
    if (!org) {
      return null;
    }
    return {
      organizationId: org.id,
      planName: process.env.BILLING_PLAN_NAME ?? "beta",
      status: "ACTIVE" as const,
      aiPromptsLimit: Number(process.env.BILLING_AI_PROMPTS_LIMIT ?? 100),
      aiPromptsUsed: 0,
      stripeCustomerPortalUrl: null as string | null,
      devNote: "Contadores reais após Stripe; Customer Portal quando `STRIPE` estiver configurado."
    };
  }
}
