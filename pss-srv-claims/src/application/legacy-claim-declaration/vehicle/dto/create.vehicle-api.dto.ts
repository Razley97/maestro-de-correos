import { IsOptional, IsString, MaxLength, MinLength, Validate } from 'class-validator';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateVehicleApiDto {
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
  model?: string;

  @IsString()
  @MaxLength(120)
 @IsOptional()
  chasisNumber?: string;
 
  @IsString()
  @MaxLength(120)
  @IsOptional()
  engineNumber?: string;
  
  @IsString()
  @MaxLength(50)
  brand?: string;

  @IsString()
  @Validate(RutValidator)
  customerIdentityNumber: string;

  @IsString()
  @MaxLength(200)
  customerName: string;
}
