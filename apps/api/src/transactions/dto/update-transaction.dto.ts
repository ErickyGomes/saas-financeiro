import { ReconciliationStatus } from "@prisma/client";
import { IsDateString, IsInt, IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class UpdateTransactionDto {
  @IsOptional()
  @IsUUID()
  accountId?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @IsOptional()
  @IsInt()
  amountCents?: number;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsDateString()
  occurredAt?: string;

  @IsOptional()
  @IsString()
  @MinLength(0)
  description?: string;

  @IsOptional()
  reconciliationStatus?: ReconciliationStatus;

  @IsOptional()
  @IsInt()
  version?: number;
}
