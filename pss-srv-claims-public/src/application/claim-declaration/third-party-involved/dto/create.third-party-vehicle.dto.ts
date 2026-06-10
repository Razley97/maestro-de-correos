import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ICreateThirdPartyVehicleInformation } from 'src/domain/claim-declaration/third-party-involved/interfaces/create.third-party-vehicle.interface';

export class CreateThirdPartyVehicleInformationDto
  implements ICreateThirdPartyVehicleInformation
{
  @IsString()
  @MaxLength(500)
  damageDescription: string;

  @IsString()
  @MaxLength(6)
  @IsOptional()
  vehiclePlate?: string;

  @MaxLength(30)
  @IsString()
  @IsOptional()
  identityNumber?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  @IsOptional()
  thirdPartyFullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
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
  alcoholTestConducted?: boolean;
}
