import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateVehicleApiDto {
  @IsString()
  @MinLength(6)
  @MaxLength(6)
  @SanitizeString()
  deviceId: string;

  @IsString()
  @MinLength(4)
  @MaxLength(4)
  year: string;

  @IsString()
  @MaxLength(200)
  model?: string;

  @IsString()
  @MaxLength(50)
  brand?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  chasisNumber?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  engineNumber?: string;

  @IsString()
  @Validate(RutValidator)
  @MaxLength(30)
  customerIdentityNumber: string;

  @IsString()
  @MaxLength(200)
  @SanitizeString()
  customerName: string;
}
