import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { toAuditActor } from "../audit/audit-actor.util";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { AttachmentsService } from "./attachments.service";
import { RegisterAttachmentDto } from "./dto/register-attachment.dto";

@UseGuards(OrganizationGuard)
@Controller("attachments")
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentsService) {}

  @Post("register")
  register(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: RegisterAttachmentDto
  ) {
    return this.attachments.registerUploadIntent(organizationId, dto, toAuditActor(user));
  }

  @Get("by-transaction/:transactionId")
  listForTx(
    @OrganizationId() organizationId: string,
    @Param("transactionId") transactionId: string
  ) {
    return this.attachments.listForTransaction(organizationId, transactionId);
  }
}
