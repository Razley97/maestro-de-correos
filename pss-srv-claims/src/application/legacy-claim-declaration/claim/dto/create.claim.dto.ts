import { Transform, Type } from 'class-transformer';
import {
    IsArray,
    IsBoolean,
    IsDate,
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { CreateAddressDto } from 'src/application/location/dto/create.address.dto';
import { Declarant } from 'src/domain/legacy-claim-declaration/declarant.entity';
import { PoliceReport } from 'src/domain/legacy-claim-declaration/police-report.entity';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { Vehicle } from 'src/domain/legacy-claim-declaration/vehicle.entity';
import { CreateDeclarantDto } from '../../declarant/dto/create.declarant.dto';
import { CreateDriverDto } from '../../driver/dto/create.driver.dto';
import { CreatePoliceReportDto } from '../../police-report/dto/create.police-report.dto';
import { CreateThirdPartyInvolvedManagementDto } from '../../third-party-involved/dto/create.third-party-involved-management.dto';
import { CreateVehicleDto } from '../../vehicle/dto/create.vehicle.dto';

export class CreateClaimDto {
  @IsDate()
  @Transform(({ value }) => new Date(value))
  claimDate: Date;

  @IsDate()
  @Transform(({ value }) => new Date(`1970-01-01T${value}`))
  claimTime: Date;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => CreateAddressDto)
  address: CreateAddressDto;

  @IsBoolean()
  hasAPoliceReport: boolean;

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsString()
  @MaxLength(500)
  vehicleDamageComponents: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  additionalNotes?: string;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => CreateDeclarantDto)
  declarant: Declarant;

  @ValidateNested()
  @Type(() => CreateDriverDto)
  @IsNotEmpty()
  driver: CreateDriverDto;

  @ValidateNested()
  @Type(() => CreateVehicleDto)
  @IsNotEmpty()
  vehicle: Vehicle;

  @IsUUID()
  claimCauseId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signages?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePoliceReportDto)
  policeReport?: PoliceReport;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => CreateThirdPartyInvolvedManagementDto)
  thirdPartyInvolved?: ThirdPartyInvolved;

  @IsEmail()
  contractSupervisorEmail: string;
}
