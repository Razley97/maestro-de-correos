import { IsString, IsUUID } from 'class-validator';

export class GetDocumentByCodeDto {
  @IsString()
  code: string;

  @IsUUID()
  claimId: string;
}

export class GetDocumentByIdDto {
  @IsString()
  documentId: string;

  @IsUUID()
  claimId: string;
}
