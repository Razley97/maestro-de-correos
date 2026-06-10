import { IsString, MaxLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateLicenseClassDto {
  @IsString()
  @MaxLength(200)
  @SanitizeString()
  name: string;
}
