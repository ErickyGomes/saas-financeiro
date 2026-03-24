import { IsString, IsUUID } from "class-validator";

export class ImpersonateDto {
  @IsUUID()
  userId!: string;

  @IsUUID()
  organizationId!: string;
}
