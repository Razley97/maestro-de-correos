import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UploadDocumentDto {
  @IsString()
  documentType: string;

  @IsString()
  @IsOptional()
  @MaxLength(4)
  year: string;

  @IsString()
  @MaxLength(8)
  deviceId: string;

  @IsString()
  @MaxLength(8)
  shortId: string;

  @IsString()
  @IsOptional()
  files?: string;
}
