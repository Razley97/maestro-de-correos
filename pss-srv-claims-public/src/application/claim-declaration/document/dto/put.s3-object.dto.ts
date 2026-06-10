import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { S3Sites } from '../enums/s3-folders.enum';

export class PutParamS3ObjectDto {
  @IsEnum(S3Sites)
  @IsOptional()
  site?: S3Sites;

  @IsString()
  @IsOptional()
  @SanitizeString()
  documentType?: string;
}
