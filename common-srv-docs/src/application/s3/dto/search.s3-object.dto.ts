import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { S3Folders } from '../enum/s3-folders.enum';

export class SearchParamS3ObjectDto {
  @IsEnum(S3Folders)
  @IsOptional()
  folder?: S3Folders;

  @IsString()
  @IsOptional()
  subFolder?: string;

  @IsString()
  @IsOptional()
  filename?: string;

  @IsString()
  @IsOptional()
  keyword?: string;

  @IsOptional()
  @Type(() => Number)
  expiresIn?: number;
}
