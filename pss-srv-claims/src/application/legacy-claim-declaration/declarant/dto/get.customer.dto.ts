import { IsNotEmpty, IsString, MaxLength, Validate } from 'class-validator';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class GetCustomerDto {
  @IsString()
  @MaxLength(8)
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @MaxLength(15)
  @IsNotEmpty()
  @Validate(RutValidator)
  customerIdentityNumber: string;
}
