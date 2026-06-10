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
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { PutJudicialCourtDto } from './put.judicial-court.dto';

export class PutPoliceReportDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  policeStationReference?: string;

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
  @Type(() => PutJudicialCourtDto)
  judicialCourt?: JudicialCourt;
}
