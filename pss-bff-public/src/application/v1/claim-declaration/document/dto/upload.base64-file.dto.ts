import { IsOptional, IsString, MaxLength } from 'class-validator';

export class TemporalBase64UploadDto {
  @IsString()
  @MaxLength(100)
  filename: string;

  @IsString()
  @MaxLength(10)
  documentType: string;

  @IsString()
  buffer: string;

  @IsString()
  contentType: string;

  @IsString()
  @IsOptional()
  documentId: string;
}
