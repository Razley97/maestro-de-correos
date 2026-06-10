import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { ValidateRecaptcha } from 'src/infraestructure/decorators/validate-recaptcha.decorator';

export class CreateTheftNotificationDto {
  @IsString()
  @MaxLength(100)
  fullName: string;

  @IsString()
  @MaxLength(20)
  phoneNumber: string;

  @IsArray()
  @IsString({ each: true })
  @IsEmail({}, { each: true })
  emails: string[];

  @IsBoolean()
  hasGps: boolean;

  @IsString()
  @MaxLength(500)
  observations: string;

  @IsString()
  @MaxLength(8)
  @MinLength(6)
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisorEmail?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  customerEmail?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  customerIdentityNumber?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  customerName?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisor?: string;

  @Validate(ValidateRecaptcha)
  @IsString()
  recaptcha: string;
}
