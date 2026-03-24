import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { toAuditActor } from "../audit/audit-actor.util";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { CreateImportJobDto } from "./dto/create-import-job.dto";
import { ImportService } from "./import.service";

@UseGuards(OrganizationGuard)
@Controller("imports")
export class ImportController {
  constructor(private readonly imports: ImportService) {}

  @Post("jobs")
  createJob(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: CreateImportJobDto
  ) {
    return this.imports.createJob(organizationId, dto, toAuditActor(user));
  }

  @Get("jobs")
  list(@OrganizationId() organizationId: string) {
    return this.imports.listJobs(organizationId);
  }

  @Get("jobs/:id")
  one(@OrganizationId() organizationId: string, @Param("id") id: string) {
    return this.imports.getJob(organizationId, id);
  }
}
