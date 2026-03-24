import { IsOptional, IsString, MinLength } from "class-validator";

export class SuggestCategoryDto {
  @IsString()
  @MinLength(1)
  description!: string;

  @IsOptional()
  @IsString()
  locale?: string;
}
