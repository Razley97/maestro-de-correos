import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { S3Sites } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';

export class GetDocumentDto {
  @IsEnum(S3Sites)
  site: S3Sites;

  @IsUUID()
  @IsOptional()
  documentId?: string;
}
