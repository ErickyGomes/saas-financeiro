import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { toAuditActor } from "../audit/audit-actor.util";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@UseGuards(OrganizationGuard)
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  list(@OrganizationId() organizationId: string) {
    return this.categories.list(organizationId);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: CreateCategoryDto
  ) {
    return this.categories.create(organizationId, dto, toAuditActor(user));
  }

  @Patch(":id")
  update(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string,
    @Body() dto: UpdateCategoryDto
  ) {
    return this.categories.update(organizationId, id, dto, toAuditActor(user));
  }

  @Delete(":id")
  remove(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string
  ) {
    return this.categories.remove(organizationId, id, toAuditActor(user));
  }
}
