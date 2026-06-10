import { IsString, MaxLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateLicenseTypeDto {
  @IsString()
  @MaxLength(200)
  @SanitizeString()
  name: string;
}
