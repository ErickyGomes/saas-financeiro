import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { AccountsModule } from "./accounts/accounts.module";
import { AiModule } from "./ai/ai.module";
import { AttachmentsModule } from "./attachments/attachments.module";
import { AuditModule } from "./audit/audit.module";
import { AuthModule } from "./auth/auth.module";
import { BillingModule } from "./billing/billing.module";
import { CacheModule } from "./cache/cache.module";
import { CategoriesModule } from "./categories/categories.module";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { TenantIpThrottlerGuard } from "./common/guards/tenant-ip-throttler.guard";
import { HealthModule } from "./health/health.module";
import { ImportModule } from "./import/import.module";
import { OrganizationsModule } from "./organizations/organizations.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ReportsModule } from "./reports/reports.module";
import { TransactionsModule } from "./transactions/transactions.module";
import { UsersModule } from "./users/users.module";
import { WebhooksModule } from "./webhooks/webhooks.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // prisma/.env tem DATABASE_URL + segredos de desenvolvimento; .env na raiz da API sobrepõe.
      envFilePath: ["prisma/.env", ".env"]
    }),
    ThrottlerModule.forRoot([
      {
        name: "short",
        ttl: 60_000,
        limit: Number(process.env.THROTTLE_LIMIT_PER_MIN ?? 120)
      }
    ]),
    PrismaModule,
    AuditModule,
    CacheModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    AccountsModule,
    CategoriesModule,
    TransactionsModule,
    AiModule,
    AttachmentsModule,
    ImportModule,
    ReportsModule,
    BillingModule,
    WebhooksModule,
    HealthModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: TenantIpThrottlerGuard }
  ]
})
export class AppModule {}
