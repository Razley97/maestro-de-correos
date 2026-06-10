import { Transform } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ClaimWarrantyEnum } from '../../../dashboard/enums/claim-analysis.enum';

export class CreateServiceOrderDto {
  @IsString()
  @MaxLength(20)
  osId: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  policyNumber?: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  prime?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  deductible?: number;

  @IsString()
  @MaxLength(30)
  @IsOptional()
  osGroup?: string;

  @IsEnum(ClaimWarrantyEnum)
  @IsOptional()
  claimWarranty?: ClaimWarrantyEnum;

  @IsString()
  @MaxLength(10)
  @IsOptional()
  customerRut?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  customerName?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisor?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisorEmail?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  insuranceCompanyClaimId?: string;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  workshopEntryDate?: Date;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  workshopDepartureDate?: Date;

  @IsNumber()
  @IsOptional()
  daysInWorkshop?: number;

  @IsNumber()
  @IsOptional()
  claimCost?: number;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  damageDetails?: string;
}
