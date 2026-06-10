import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Validate,
  ValidateIf,
} from 'class-validator';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateDriverDto {
  @IsEnum(IdentifierType)
  identifierType: IdentifierType;

  @IsString()
  @MaxLength(20)
  @ValidateIf((o) => o.identifierType === IdentifierType.RUT)
  @Validate(RutValidator)
  identityNumber: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  fullName: string;

  @IsString()
  @MinLength(9)
  @MaxLength(20)
  phoneNumber: string;

  @IsEmail({}, { each: true })
  emails: string[];

  @IsBoolean()
  isConsideredGuilty: boolean;

  @IsUUID()
  licenseTypeId: string;

  @IsUUID()
  licenseClassId: string;

  @IsBoolean()
  hasValidLicense: boolean;

  @IsDateString()
  licenseValidityStartDate: string;

  @IsDateString()
  licenseValidityEndDate: string;
}
