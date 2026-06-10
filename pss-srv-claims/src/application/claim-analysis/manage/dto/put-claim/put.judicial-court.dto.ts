import { Transform } from 'class-transformer';
import {
  IsDate,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class PutJudicialCourtDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  name?: string;

  @IsDate()
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  citationDate?: Date;
}
