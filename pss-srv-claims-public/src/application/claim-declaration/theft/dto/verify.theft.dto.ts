import { IsString, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class VerifyTheftDto {
  @IsString()
  @MaxLength(8)
  @MinLength(6)
  @SanitizeString()
  patent: string;
}
