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
import { JudicialCourt } from 'src/domain/legacy-claim-declaration/judicial-court.entity';
import { CreateJudicialCourtDto } from '../../judicial-court/dto/create.judicial-court.dto';

export class CreatePoliceReportDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  policeStationReference: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  policeReportNumber: string;

  @IsBoolean()
  hasACourtDate: boolean;

  @IsBoolean()
  @IsOptional()
  hasARetainedLicense?: boolean;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  reportDate?: Date;

  @IsBoolean()
  alcoholTestConducted: boolean;

  @IsBoolean()
  InjuriesOcurred: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateJudicialCourtDto)
  judicialCourt?: JudicialCourt;
}
