import { IsEnum, IsUUID } from 'class-validator';
import { S3Sites } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';

export class PutDocumentDto {
  @IsEnum(S3Sites)
  site?: S3Sites;

  @IsUUID()
  documentId: string;
}
