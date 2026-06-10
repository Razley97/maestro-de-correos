import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class PutThirdPartyVehicleInformationDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  id?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  damageDescription?: string;

  @IsString()
  @MaxLength(6)
  @IsOptional()
  vehiclePlate?: string;

  @IsOptional()
  @Validate(RutValidator)
  @IsString()
  @IsOptional()
  identityNumber?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  thirdPartyFullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @IsOptional()
  phoneNumber?: string;

  @IsOptional()
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsOptional()
  @IsBoolean()
  @IsOptional()
  hasInsurance?: boolean;

  @IsOptional()
  @IsBoolean()
  @IsOptional()
  alcoholTestConducted?: boolean;
}
