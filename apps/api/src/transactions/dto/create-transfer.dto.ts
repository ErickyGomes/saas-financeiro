import { IsDateString, IsInt, IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class CreateTransferDto {
  @IsUUID()
  fromAccountId!: string;

  @IsUUID()
  toAccountId!: string;

  /** Montante positivo em centavos (mesma moeda das contas). */
  @IsInt()
  amountCents!: number;

  @IsDateString()
  occurredAt!: string;

  @IsOptional()
  @IsString()
  @MinLength(0)
  description?: string;
}
