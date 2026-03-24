import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateMeDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  themePreference?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  locale?: string | null;
}
