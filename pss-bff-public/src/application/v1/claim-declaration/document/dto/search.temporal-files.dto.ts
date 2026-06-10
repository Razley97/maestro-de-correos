import { IsString } from 'class-validator';

export class TemporalSearchDto {
  @IsString()
  keyword: string;
}
