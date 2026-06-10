import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class PutClaimDto {
  @IsString()
  @IsOptional()
  claimCode?: string;

  @IsOptional()
  claimDate?: Date;

  @IsOptional()
  claimTime?: Date;

  @IsOptional()
  address?: any;

  @IsOptional()
  vehicle?: any;

  @IsBoolean()
  @IsOptional()
  hasAPoliceReport?: boolean;

  @IsString()
  @MaxLength(1000)
  @IsOptional()
  description?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  vehicleDamageComponents?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  additionalNotes?: string;

  @IsOptional()
  declarant?: any;

  @IsOptional()
  driver?: any;

  @IsOptional()
  @IsUUID()
  @IsOptional()
  claimCauseId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signages?: string[];

  @IsOptional()
  policeReport?: any;

  @IsOptional()
  thirdPartyInvolved?: string;

  @IsOptional()
  serviceOrder?: any;

  @IsOptional()
  totalLossAnalysis?: any;

  @IsOptional()
  generalManagement?: any;
}
