import { IsString, MaxLength, MinLength } from 'class-validator';

export class FindVehicleDto {
  @IsString()
  @MaxLength(6)
  @MinLength(6)
  deviceId?: string;
}
