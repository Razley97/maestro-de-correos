import { DocumentType } from 'src/domain/legacy-claim-declaration/document/document-type.entity';

export interface S3File {
  filename: string;
  documentType: DocumentType;
}
