import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { GeneralManagement } from 'src/domain/claim-analysis/entities/generalManagement.entity';
import { ServiceOrder } from 'src/domain/claim-analysis/entities/service-order.entity';
import { TotalLossAnalysis } from 'src/domain/claim-analysis/entities/totalLossAnalysis.entity';
import { Declarant } from 'src/domain/legacy-claim-declaration/declarant.entity';
import { PoliceReport } from 'src/domain/legacy-claim-declaration/police-report.entity';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { Vehicle } from 'src/domain/legacy-claim-declaration/vehicle.entity';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { PutAddressDto } from './put.address.dto';
import { PutDeclarantDto } from './put.declarant.dto';
import { PutDriverDto } from './put.driver.dto';
import { PutGeneralManagementDto } from './put.general-management.dto';
import { PutPoliceReportDto } from './put.police-report.dto';
import { PutServiceOrderDto } from './put.service-order.dto';
import { PutThirdPartyInvolvedManagementDto } from './put.third-party-involved-management.dto';
import { PutTotalLossAnalysisDto } from './put.total-analysis.dto';
import { PutVehicleDto } from './put.vehicle.dto';

export class PutClaimDto {
  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  claimDate?: Date;

  @IsDate()
  @Transform(({ value }) => new Date(`1970-01-01T${value}`))
  @IsOptional()
  claimTime?: string;

  @ValidateNested()
  @Type(() => PutAddressDto)
  @IsOptional()
  address?: PutAddressDto;

  @ValidateNested()
  @Type(() => PutVehicleDto)
  @IsOptional()
  vehicle?: Vehicle;

  @IsBoolean()
  @IsOptional()
  hasAPoliceReport?: boolean;

  @IsString()
  @MaxLength(1000)
  @IsOptional()
  @SanitizeString()
  description?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  vehicleDamageComponents?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  additionalNotes?: string;

  @ValidateNested()
  @Type(() => PutDeclarantDto)
  @IsOptional()
  declarant?: Declarant;

  @ValidateNested()
  @Type(() => PutDriverDto)
  @IsNotEmpty()
  @IsOptional()
  driver?: PutDriverDto;

  @IsOptional()
  @IsUUID()
  @IsOptional()
  claimCauseId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signages?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => PutPoliceReportDto)
  policeReport?: PoliceReport;

  @ValidateNested()
  @Type(() => PutThirdPartyInvolvedManagementDto)
  @IsOptional()
  thirdPartyInvolved?: ThirdPartyInvolved;

  @ValidateNested()
  @Type(() => PutServiceOrderDto)
  @IsOptional()
  serviceOrder?: ServiceOrder;

  @ValidateNested()
  @Type(() => PutTotalLossAnalysisDto)
  @IsOptional()
  totalLossAnalysis?: TotalLossAnalysis;

  @ValidateNested()
  @Type(() => PutGeneralManagementDto)
  @IsOptional()
  generalManagement?: GeneralManagement;

  @IsString()
  @IsOptional()
  role?: string;

  @IsUUID()
  @IsOptional()
  userId?: string;
}
