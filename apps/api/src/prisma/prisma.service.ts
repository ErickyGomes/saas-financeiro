import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Prisma, PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /** Variável de sessão para políticas RLS (quando `prisma/rls.sql` estiver aplicado). */
  async setSessionOrganizationId(organizationId: string | null): Promise<void> {
    if (!organizationId) {
      await this.$executeRaw(Prisma.sql`SELECT set_config('app.current_organization_id', '', true)`);
      return;
    }
    await this.$executeRaw(
      Prisma.sql`SELECT set_config('app.current_organization_id', ${organizationId}, true)`
    );
  }
}
