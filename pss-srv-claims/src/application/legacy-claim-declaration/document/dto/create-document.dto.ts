import { Type } from 'class-transformer';
import {
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
    ValidateNested,
} from 'class-validator';
import { DocumentType } from 'src/domain/legacy-claim-declaration/document/document-type.entity';
import { CreateDocumentTypeDto } from '../../document-type/dto/create-document-type.dto';

export class CreateDocumentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  url: string;

  @ValidateNested()
  @Type(() => CreateDocumentTypeDto)
  @IsNotEmpty()
  documentType: DocumentType;
}
