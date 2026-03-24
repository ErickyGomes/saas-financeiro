import { IsDateString, IsOptional, IsString, MinLength } from "class-validator";

export class AskDto {
  @IsString()
  @MinLength(1)
  question!: string;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
