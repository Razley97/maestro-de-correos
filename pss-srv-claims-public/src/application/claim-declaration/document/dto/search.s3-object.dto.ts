import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { S3Folders } from '../enums/s3-folders.enum';

export class SearchParamS3ObjectDto {
  @IsEnum(S3Folders)
  @IsOptional()
  folder?: S3Folders;

  @IsOptional()
  @SanitizeString()
  subFolder?: string;

  @IsString()
  @IsOptional()
  @SanitizeString()
  filename?: string;

  @IsString()
  @IsOptional()
  @SanitizeString()
  keyword?: string;

  @IsString()
  @IsOptional()
  @SanitizeString()
  documentId?: string;
}
