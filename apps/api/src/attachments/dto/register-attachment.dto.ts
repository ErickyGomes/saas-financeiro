import { IsInt, IsString, IsUUID, MaxLength, Min } from "class-validator";

export class RegisterAttachmentDto {
  @IsUUID()
  transactionId!: string;

  @IsString()
  @MaxLength(255)
  fileName!: string;

  @IsString()
  @MaxLength(128)
  mimeType!: string;

  @IsInt()
  @Min(1)
  sizeBytes!: number;
}
