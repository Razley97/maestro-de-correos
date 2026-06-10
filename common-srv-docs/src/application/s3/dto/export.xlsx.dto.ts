import { IsArray, IsEnum, IsString } from 'class-validator';
import { S3Sites } from '../enum/s3-folders.enum';

export class ExportExcelDto {
  @IsArray()
  data: any[];

  @IsEnum(S3Sites)
  site: S3Sites;

  @IsString()
  filename: string;
}
