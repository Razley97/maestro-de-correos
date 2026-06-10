import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Validate,
  ValidateIf,
} from 'class-validator';
import { format, validate } from 'rut.js';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateDriverDto {
  @IsEnum(IdentifierType)
  @IsOptional()
  identifierType?: IdentifierType;

  @IsString()
  @MaxLength(30)
  @ValidateIf((o) => o.identifierType === IdentifierType.RUT)
  @Validate(RutValidator)
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  identityNumber: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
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
