import { IsOptional, IsString } from 'class-validator';

export class TemporalGetDto {
  @IsString()
  filename: string;

  @IsString()
  @IsOptional()
  subFolder?: string;
}
