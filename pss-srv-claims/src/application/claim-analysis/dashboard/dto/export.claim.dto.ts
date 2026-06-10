import { IsArray, IsEnum, IsString } from 'class-validator';
import { S3Sites } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';

export class ExportClaimDto {
  @IsArray({ each: true })
  data: any[];

  @IsEnum(S3Sites)
  site: S3Sites;

  @IsString()
  filename: string;
}
