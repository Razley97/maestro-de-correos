import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateAddressDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  streetAndNumber: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  city: string;

  // @IsString()
  // @MinLength(1)
  // @MaxLength(500)
  // addressReferences: string;

  @IsUUID()
  communeId: string;
}
