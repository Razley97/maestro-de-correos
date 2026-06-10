import { IsEnum, IsOptional } from 'class-validator';
import { S3Sites } from '../enums/s3-folders.enum';

export class GetParamS3ObjectDto {
  @IsEnum(S3Sites)
  @IsOptional()
  site?: S3Sites;
}
