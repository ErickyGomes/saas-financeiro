import { Injectable } from "@nestjs/common";
import { CacheService } from "../cache/cache.service";
import { TransactionsService } from "../transactions/transactions.service";

@Injectable()
export class ReportsService {
  constructor(
    private readonly transactions: TransactionsService,
    private readonly cache: CacheService
  ) {}

  async dre(organizationId: string, from: string, to: string) {
    const ver = await this.cache.getReportVersion(organizationId);
    const cacheKey = `reports:dre:${organizationId}:${ver}:${from}:${to}`;
    const hit = await this.cache.getJson<unknown>(cacheKey);
    if (hit) {
      return hit;
    }
    const summary = await this.transactions.summary(organizationId, from, to);
    const body = { kind: "DRE_LIGHT" as const, ...summary };
    await this.cache.setJson(cacheKey, body, 120);
    return body;
  }

  async exportCsv(organizationId: string, from: string, to: string) {
    const rows = await this.transactions.list(organizationId, {
      from,
      to,
      take: 50_000,
      skip: 0
    });
    const header = [
      "id",
      "occurredAt",
      "amountCents",
      "currencyCode",
      "description",
      "account",
      "category",
      "reconciliationStatus",
      "transferId"
    ];
    const lines = [header.join(",")];
    for (const r of rows) {
      const vals = [
        r.id,
        r.occurredAt.toISOString(),
        r.amountCents,
        r.currencyCode,
        JSON.stringify(r.description ?? ""),
        JSON.stringify(r.account?.name ?? ""),
        JSON.stringify(r.category?.name ?? ""),
        r.reconciliationStatus,
        r.transferId ?? ""
      ];
      lines.push(vals.join(","));
    }
    return lines.join("\n");
  }
}
