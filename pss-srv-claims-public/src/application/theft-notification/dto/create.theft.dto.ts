import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { MESSAGE, REGEX } from 'src/infraestructure/common/helpers/regex-rules';

export class CreateTheftNotificationDto {
  @IsString()
  @MaxLength(200)
  @SanitizeString()
  fullName: string;

  @IsString()
  @MaxLength(20)
  @Matches(REGEX.PHONE_NUMBER_RULE, {
    message: MESSAGE.PHONE_NUMBER_MESSAGE,
  })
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
  @MaxLength(10)
  deviceId: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisorEmail?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  customerEmail?: string;

  @IsOptional()
  @IsString()
  recaptcha?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  customerIdentityNumber?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  customerName?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  contractSupervisor?: string;
}
