import { IsDateString, IsOptional } from "class-validator";

export class SummaryQueryDto {
  @IsDateString()
  from!: string;

  @IsDateString()
  to!: string;

  @IsOptional()
  @IsDateString()
  accountId?: string;
}
