import { DocumentType } from 'src/domain/claim-declaration/document/document-type.entity';

export interface S3File {
  filename: string;
  documentType: DocumentType;
  description: string;
}
