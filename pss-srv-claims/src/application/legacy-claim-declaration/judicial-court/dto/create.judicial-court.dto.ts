import { Transform } from 'class-transformer';
import { IsDate, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateJudicialCourtDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  citationDate: Date;
}
