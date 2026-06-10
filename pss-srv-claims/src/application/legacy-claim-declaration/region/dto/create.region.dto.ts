import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRegionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  regionName: string;
}
