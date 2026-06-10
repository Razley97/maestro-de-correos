import { IsOptional, IsString, IsUUID } from 'class-validator';

export class GetDocumentByCodeDto {
  @IsString()
  code: string;

  @IsUUID()
  claimId: string;
}

export class GetDocumentByFilenameDto {
  @IsString()
  @IsOptional()
  documentId?: string;

  @IsUUID()
  @IsOptional()
  claimId?: string;
}
