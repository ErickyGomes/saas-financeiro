import { AccountType } from "@prisma/client";
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsEnum(AccountType)
  type?: AccountType;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsInt()
  openingBalanceCents?: number;

  @IsOptional()
  @IsDateString()
  openingBalanceAt?: string;

  @IsOptional()
  @IsInt()
  version?: number;
}
