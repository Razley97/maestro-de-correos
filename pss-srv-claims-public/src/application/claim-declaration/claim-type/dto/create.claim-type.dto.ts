import { IsString, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateClaimTypeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  name: string;

  @IsString()
  @MinLength(1)
  @MaxLength(20)
  code: string;
}
