import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards
} from "@nestjs/common";
import { MemberRole } from "@prisma/client";
import { randomUUID } from "crypto";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { AcceptInviteDto } from "./dto/accept-invite.dto";
import { CreateInviteDto } from "./dto/create-invite.dto";
import { PatchOrganizationDto } from "./dto/patch-organization.dto";
import { OrganizationsService } from "./organizations.service";

@Controller("organizations")
export class OrganizationsController {
  constructor(private readonly organizations: OrganizationsService) {}

  @Get("mine")
  listMine(@CurrentUser() user: { id: string }) {
    return this.organizations.listForUser(user.id);
  }

  @Get("current")
  @UseGuards(OrganizationGuard)
  current(
    @CurrentUser() user: { id: string },
    @OrganizationId() organizationId: string
  ) {
    return this.organizations.getCurrent(user.id, organizationId);
  }

  @Patch("current/settings")
  @UseGuards(OrganizationGuard, RolesGuard)
  @Roles(MemberRole.ADMIN)
  patchSettings(
    @OrganizationId() organizationId: string,
    @Body() dto: PatchOrganizationDto
  ) {
    return this.organizations.updateSettings(organizationId, dto);
  }

  @Get("current/members")
  @UseGuards(OrganizationGuard)
  listMembers(@OrganizationId() organizationId: string) {
    return this.organizations.listMembers(organizationId);
  }

  @Post("current/invites")
  @UseGuards(OrganizationGuard, RolesGuard)
  @Roles(MemberRole.ADMIN)
  createInvite(
    @OrganizationId() organizationId: string,
    @Body() dto: CreateInviteDto
  ) {
    return this.organizations.createInvite(organizationId, dto.email, dto.role ?? "VIEWER");
  }

  @Delete("current/members/:memberId")
  @UseGuards(OrganizationGuard, RolesGuard)
  @Roles(MemberRole.ADMIN)
  removeMember(
    @OrganizationId() organizationId: string,
    @Param("memberId") memberId: string
  ) {
    return this.organizations.removeMember(organizationId, memberId);
  }

  /** Aceitar convite (JWT do utilizador; sem `X-Organization-Id`). */
  @Post("invites/accept")
  acceptInvite(@CurrentUser() user: { id: string }, @Body() dto: AcceptInviteDto) {
    return this.organizations.acceptInvite(user.id, dto.token);
  }

  @Post("current/takeout-request")
  @UseGuards(OrganizationGuard, RolesGuard)
  @Roles(MemberRole.ADMIN)
  takeoutRequest(@OrganizationId() organizationId: string) {
    return {
      organizationId,
      jobId: randomUUID(),
      status: "QUEUED" as const,
      note: "Stub: takeout ZIP/JSON — job assíncrono e URL assinada (GCS) em fase posterior."
    };
  }

  @Post("current/purge-request")
  @UseGuards(OrganizationGuard, RolesGuard)
  @Roles(MemberRole.ADMIN)
  purgeRequest(@OrganizationId() organizationId: string) {
    return {
      organizationId,
      status: "SCHEDULED" as const,
      note: "Stub: job de anonimização/hard delete após retenção — ver docs/compliance-retention.md"
    };
  }
}
