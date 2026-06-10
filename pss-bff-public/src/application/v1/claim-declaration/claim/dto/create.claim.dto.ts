import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { ValidateRecaptcha } from 'src/infraestructure/decorators/validate-recaptcha.decorator';

export class CreateClaimDto {
  @IsString()
  @MaxLength(8)
  @MinLength(8)
  shortId: string;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  claimDate: Date;

  @IsString()
  claimTime: string;

  @IsNotEmpty()
  address: any;

  @IsBoolean()
  hasAPoliceReport: boolean;

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsString()
  @MaxLength(500)
  vehicleDamageComponents: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  additionalNotes?: string;

  @IsNotEmpty()
  declarant: any;

  @IsNotEmpty()
  driver: any;

  @IsNotEmpty()
  vehicle: any;

  @IsUUID()
  claimCauseId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signages?: string[];

  @IsOptional()
  policeReport?: any;

  @IsNotEmpty()
  thirdPartyInvolved?: any;

  @IsString()
  @IsOptional()
  contractSupervisorEmail?: string;

  @IsOptional()
  documents?: any[];

  @IsString()
  @Validate(ValidateRecaptcha)
  reCaptcha: string;
}
