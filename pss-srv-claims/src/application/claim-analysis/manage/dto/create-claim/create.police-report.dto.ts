import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, ValidateNested } from 'class-validator';
import { JudicialCourt } from 'src/domain/legacy-claim-declaration/judicial-court.entity';
import { CreateJudicialCourtDto } from './create.judicial-court.dto';

export class CreatePoliceReportDto {
  @IsBoolean()
  @IsOptional()
  hasACourtDate?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateJudicialCourtDto)
  judicialCourt?: JudicialCourt;
}
