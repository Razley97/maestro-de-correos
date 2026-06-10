import {
    IsBoolean,
    IsEmail,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    Validate,
} from 'class-validator';
import { ICreateThirdPartyVehicleInformation } from 'src/domain/legacy-claim-declaration/third-party-involved/interfaces/create.third-party-vehicle.interface';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateThirdPartyVehicleInformationDto
  implements ICreateThirdPartyVehicleInformation
{
  @IsString()
  @MaxLength(500)
  damageDescription: string;

  @IsString()
  @MaxLength(6)
  vehiclePlate: string;

  @IsOptional()
  @Validate(RutValidator)
  @IsString()
  identityNumber: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  thirdPartyFullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phoneNumber: string;

  @IsOptional()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsBoolean()
  hasInsurance: boolean;

  @IsOptional()
  @IsBoolean()
  alcoholTestConducted: boolean;
}
