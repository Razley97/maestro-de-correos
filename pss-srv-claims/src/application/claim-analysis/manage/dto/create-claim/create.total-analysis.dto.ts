import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CoverageEnum } from '../../enums/coverage.enum';
import { GpsStatusEnum } from '../../enums/gps-status.enum';
import { TotalLossDescriptionEnum } from '../../enums/totalLossDescription.enum';
import { TotalLossLocationEnum } from '../../enums/totalLossLocation.enum';
import { TotalLossType } from '../../enums/totalLossType.enum';

export class CreateTotalLossAnalysisDto {
  @IsEnum(TotalLossType)
  @IsOptional()
  lossType?: TotalLossType;

  @IsEnum(TotalLossDescriptionEnum)
  @IsOptional()
  lossDescription?: TotalLossDescriptionEnum;

  @IsEnum(CoverageEnum)
  @IsOptional()
  coverage?: CoverageEnum;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  lossDeclaredDate?: Date;

  @IsEnum(TotalLossLocationEnum)
  @IsOptional()
  lossLocation?: TotalLossLocationEnum;

  @IsBoolean()
  @IsOptional()
  reportedTheft?: boolean;

  @IsBoolean()
  @IsOptional()
  hasGps?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  gpsCompany?: string;

  @IsEnum(GpsStatusEnum)
  @MaxLength(30)
  @IsOptional()
  gpsStatus?: GpsStatusEnum;

  @IsBoolean()
  lossManage: boolean;

  @IsBoolean()
  @IsOptional()
  hasKeys?: boolean;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  dateKeysReceived?: Date;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  receptorKeysName?: string;

  @IsBoolean()
  @IsOptional()
  foundVehicle?: boolean;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  foundVehicleDate?: Date;

  @IsBoolean()
  @IsOptional()
  foundVehicleReport?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  foundVehicleReportSentBy?: string;
}
