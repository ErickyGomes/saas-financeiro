import { MemberRole } from "@prisma/client";
import { IsEmail, IsEnum, IsOptional } from "class-validator";

export class CreateInviteDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsEnum(MemberRole)
  role?: MemberRole;
}
