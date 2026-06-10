import { IsString, MaxLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class UpdateDocumentDto {
  @IsString()
  @MaxLength(4)
  year: string;

  @IsString()
  @MaxLength(200)
  @SanitizeString()
  filename: string;
}
