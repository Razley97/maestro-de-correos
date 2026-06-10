import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { format, validate } from 'rut.js';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class CreateDeclarantDto {
  @IsEnum(IdentifierType)
  identifierType: IdentifierType;

  @IsEnum(IdentifierType)
  @IsOptional()
  customerIdentifierType?: IdentifierType;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  customerName: string;

  @Validate(RutValidator)
  @IsString()
  @MaxLength(30)
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  customerIdentityNumber: string;

  @Validate(RutValidator)
  @IsString()
  @MaxLength(30)
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  declarantIdentityNumber: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  declarantFullName?: string;

  @IsString()
  @MaxLength(20)
  phoneNumber: string;

  @IsArray()
  @IsString({ each: true })
  @IsEmail({}, { each: true })
  emails: string[];
}
