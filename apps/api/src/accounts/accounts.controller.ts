import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { toAuditActor } from "../audit/audit-actor.util";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { AccountsService } from "./accounts.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";

@UseGuards(OrganizationGuard)
@Controller("accounts")
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Get()
  list(@OrganizationId() organizationId: string) {
    return this.accounts.list(organizationId);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: CreateAccountDto
  ) {
    return this.accounts.create(organizationId, dto, toAuditActor(user));
  }

  @Patch(":id")
  update(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string,
    @Body() dto: UpdateAccountDto
  ) {
    return this.accounts.update(organizationId, id, dto, toAuditActor(user));
  }

  @Delete(":id")
  remove(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string
  ) {
    return this.accounts.remove(organizationId, id, toAuditActor(user));
  }
}
