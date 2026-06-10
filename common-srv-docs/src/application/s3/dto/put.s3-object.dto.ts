import { IsEnum } from 'class-validator';
import { S3Sites } from '../enum/s3-folders.enum';

export class PutParamS3ObjectDto {
  @IsEnum(S3Sites)
  site: S3Sites;
}
