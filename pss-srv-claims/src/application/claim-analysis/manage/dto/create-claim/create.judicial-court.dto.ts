import { Transform } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';

export class CreateJudicialCourtDto {
  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  citationDate?: Date;
}
