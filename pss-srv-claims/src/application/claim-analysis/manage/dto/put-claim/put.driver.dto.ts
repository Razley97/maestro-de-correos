import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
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
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class PutDriverDto {
  @IsEnum(IdentifierType)
  @IsOptional()
  identifierType?: IdentifierType;

  @IsString()
  @MaxLength(20)
  @ValidateIf((o) => o.identifierType === IdentifierType.RUT)
  @Validate(RutValidator)
  @IsOptional()
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  identityNumber?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  fullName?: string;

  @IsString()
  @MinLength(9)
  @MaxLength(20)
  @IsOptional()
  phoneNumber?: string;

  @IsEmail({}, { each: true })
  @IsOptional()
  emails?: string[];

  @IsBoolean()
  @IsOptional()
  isConsideredGuilty?: boolean;

  @IsUUID()
  @IsOptional()
  licenseTypeId?: string;

  @IsUUID()
  @IsOptional()
  licenseClassId?: string;

  @IsBoolean()
  @IsOptional()
  hasValidLicense?: boolean;

  @IsDate()
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  licenseValidityStartDate?: Date;

  @IsDate()
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  licenseValidityEndDate?: Date;
}
