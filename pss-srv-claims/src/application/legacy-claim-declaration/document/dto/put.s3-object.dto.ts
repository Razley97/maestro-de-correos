import { IsEnum, IsOptional, IsString } from 'class-validator';
import { S3Sites } from '../enums/s3-folders.enum';

export class PutParamS3ObjectDto {
  @IsEnum(S3Sites)
  @IsOptional()
  site?: S3Sites;

  @IsString()
  @IsOptional()
  documentType?: string;
}
