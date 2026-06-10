import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { S3Folders } from '../enums/s3-folders.enum';

export class SearchParamS3ObjectDto {
  @IsEnum(S3Folders)
  @IsOptional()
  folder?: S3Folders;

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

export class QueryBase64ObjectDto {
  @IsString()
  documentId: string;

  @IsString()
  claimId: string;
}
