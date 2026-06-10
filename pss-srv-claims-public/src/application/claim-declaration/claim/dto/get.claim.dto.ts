import { MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class GetClaimDto {
  @MinLength(8)
  @MaxLength(8)
  @SanitizeString()
  shortId: string;
}
