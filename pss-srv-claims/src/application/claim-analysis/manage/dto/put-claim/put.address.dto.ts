import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class PutAddressDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  streetAndNumber?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  city?: string;

  @IsUUID()
  @IsOptional()
  communeId?: string;
}
