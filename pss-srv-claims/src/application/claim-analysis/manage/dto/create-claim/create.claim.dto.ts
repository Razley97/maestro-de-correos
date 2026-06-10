import { Type } from 'class-transformer';
import {
    IsNotEmpty,
    IsOptional,
    IsUUID,
    ValidateNested,
} from 'class-validator';
import { CreateVehicleDto } from 'src/application/legacy-claim-declaration/vehicle/dto/create.vehicle.dto';
import { GeneralManagement } from 'src/domain/claim-analysis/entities/generalManagement.entity';
import { ServiceOrder } from 'src/domain/claim-analysis/entities/service-order.entity';
import { TotalLossAnalysis } from 'src/domain/claim-analysis/entities/totalLossAnalysis.entity';
import { PoliceReport } from 'src/domain/legacy-claim-declaration/police-report.entity';
import { Vehicle } from 'src/domain/legacy-claim-declaration/vehicle.entity';
import { CreateGeneralManagementDto } from './create.general-management.dto';
import { CreatePoliceReportDto } from './create.police-report.dto';
import { CreateServiceOrderDto } from './create.service-order.dto';
import { CreateTotalLossAnalysisDto } from './create.total-analysis.dto';

export class ClaimCreateDto {
  @IsUUID()
  @IsOptional()
  claimTypeId?: string;

  @IsUUID()
  @IsOptional()
  analystId?: string;

  @ValidateNested()
  @Type(() => CreateVehicleDto)
  vehicle: Vehicle;

  @ValidateNested()
  @Type(() => CreatePoliceReportDto)
  policeReport: PoliceReport;

  @ValidateNested()
  @Type(() => CreateServiceOrderDto)
  @IsNotEmpty()
  serviceOrder: ServiceOrder;

  @ValidateNested()
  @Type(() => CreateTotalLossAnalysisDto)
  @IsNotEmpty()
  totalLossAnalysis: TotalLossAnalysis;

  @ValidateNested()
  @Type(() => CreateGeneralManagementDto)
  @IsNotEmpty()
  generalManagement: GeneralManagement;
}
