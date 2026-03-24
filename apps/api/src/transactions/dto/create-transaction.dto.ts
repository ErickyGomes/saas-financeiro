import { ReconciliationStatus } from "@prisma/client";
import { IsDateString, IsInt, IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class CreateTransactionDto {
  @IsUUID()
  accountId!: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  /** Positivo = entrada, negativo = saída (centavos). */
  @IsInt()
  amountCents!: number;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsDateString()
  occurredAt!: string;

  @IsOptional()
  @IsString()
  @MinLength(0)
  description?: string;

  @IsOptional()
  reconciliationStatus?: ReconciliationStatus;

  @IsOptional()
  @IsUUID()
  clientMutationId?: string;
}
