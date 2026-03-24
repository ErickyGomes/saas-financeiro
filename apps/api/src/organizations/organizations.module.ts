import { Module } from "@nestjs/common";
import { RolesGuard } from "../common/guards/roles.guard";
import { OrganizationsController } from "./organizations.controller";
import { OrganizationsService } from "./organizations.service";

@Module({
  controllers: [OrganizationsController],
  providers: [OrganizationsService, RolesGuard],
  exports: [OrganizationsService]
})
export class OrganizationsModule {}
