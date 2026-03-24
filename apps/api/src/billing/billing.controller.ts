import { Controller, Get, UseGuards } from "@nestjs/common";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { BillingService } from "./billing.service";

@UseGuards(OrganizationGuard)
@Controller("billing")
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get("plan")
  plan(@OrganizationId() organizationId: string) {
    return this.billing.planForOrganization(organizationId);
  }
}
