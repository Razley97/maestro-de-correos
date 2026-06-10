import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class GetPublicCustomerDto {
  @IsString()
  @MaxLength(6)
  @MinLength(6)
  @IsOptional()
  deviceId?: string;

  @IsString()
  @MaxLength(10)
  @IsNotEmpty()
  customerIdentityNumber: string;
}
