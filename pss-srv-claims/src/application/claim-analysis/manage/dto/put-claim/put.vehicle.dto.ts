import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class PutVehicleDto {
  @IsString()
  @MinLength(6)
  @MaxLength(6)
  @IsOptional()
  deviceId?: string;

  @IsString()
  @MinLength(4)
  @MaxLength(4)
  @IsOptional()
  year?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  model?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  brand?: string;
}
