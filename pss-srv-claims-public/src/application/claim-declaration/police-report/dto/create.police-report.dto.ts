import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { JudicialCourt } from 'src/domain/claim-declaration/judicial-court.entity';
import { CreateJudicialCourtDto } from '../../judicial-court/dto/create.judicial-court.dto';

export class CreatePoliceReportDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  policeStationReference?: string;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  declarationDate?: Date | string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  policeReportNumber?: string;

  @IsBoolean()
  @IsOptional()
  hasACourtDate?: boolean;

  @IsBoolean()
  @IsOptional()
  hasARetainedLicense?: boolean;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  reportDate?: Date;

  @IsBoolean()
  @IsOptional()
  alcoholTestConducted?: boolean;

  @IsBoolean()
  @IsOptional()
  InjuriesOcurred?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateJudicialCourtDto)
  judicialCourt?: JudicialCourt;
}
