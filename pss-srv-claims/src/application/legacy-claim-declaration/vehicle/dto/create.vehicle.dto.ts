import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @MinLength(6)
  @MaxLength(6)
  deviceId: string;

  @IsString()
  @MinLength(4)
  @MaxLength(4)
  year: string;

      
  @IsString()
  @MaxLength(120)
  @IsOptional()
  chasisNumber?: string;
 
  @IsString()
  @MaxLength(120)
  @IsOptional()
  engineNumber?: string;

  @IsString()
  @MaxLength(120)
  model?: string;

  @IsString()
  @MaxLength(50)
  brand?: string;
}
