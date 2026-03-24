import { Controller, Get, Query, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { ReportsService } from "./reports.service";

@UseGuards(OrganizationGuard)
@Controller("reports")
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get("dre")
  dre(
    @OrganizationId() organizationId: string,
    @Query("from") from: string,
    @Query("to") to: string
  ) {
    return this.reports.dre(organizationId, from, to);
  }

  @Get("export.csv")
  async exportCsv(
    @OrganizationId() organizationId: string,
    @Query("from") from: string,
    @Query("to") to: string,
    @Res() res: Response
  ) {
    const csv = await this.reports.exportCsv(organizationId, from, to);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="transactions.csv"');
    res.send(csv);
  }
}
