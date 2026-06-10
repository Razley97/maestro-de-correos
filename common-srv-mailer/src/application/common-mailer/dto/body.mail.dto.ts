import { IsOptional } from 'class-validator';

export class BodyMailDto {
  @IsOptional()
  context?: string;
}
