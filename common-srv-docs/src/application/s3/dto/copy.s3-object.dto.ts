import { IsEnum, IsOptional, IsString } from 'class-validator';
import { S3Sites } from '../enum/s3-folders.enum';

export class CopyParamS3ObjectDto {
  @IsEnum(S3Sites)
  site: S3Sites;

  @IsString()
  @IsOptional()
  key?: string;
}
