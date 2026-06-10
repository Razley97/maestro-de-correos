import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class GetCustomerDto {
  @IsString()
  @MaxLength(6)
  @MinLength(6)
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @MaxLength(10)
  @IsNotEmpty()
  customerIdentityNumber: string;
}
