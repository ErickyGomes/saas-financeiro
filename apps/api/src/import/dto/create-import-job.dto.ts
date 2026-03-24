import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateImportJobDto {
  @IsString()
  @MaxLength(1024)
  storagePath!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  format?: string;
}
