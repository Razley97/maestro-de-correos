import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateJudicialCourtDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  name?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  citationDate?: string;
}
