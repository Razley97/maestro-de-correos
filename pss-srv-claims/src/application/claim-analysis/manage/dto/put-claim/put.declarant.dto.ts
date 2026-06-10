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

export class PutDeclarantDto {
  @IsEnum(IdentifierType)
  @IsOptional()
  identifierType?: IdentifierType;

  @IsEnum(IdentifierType)
  @IsOptional()
  customerIdentifierType?: IdentifierType;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  customerName?: string;

  @IsString()
  @MaxLength(15)
  @Validate(RutValidator)
  @IsOptional()
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  customerIdentityNumber?: string;

  @IsString()
  @MaxLength(15)
  @Validate(RutValidator)
  @IsOptional()
  @Transform(({ value }) =>
    validate(value) ? format(value).replace(/\./g, '') : value,
  )
  declarantIdentityNumber?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  declarantFullName?: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  phoneNumber?: string;

  @IsArray()
  @IsString({ each: true })
  @IsEmail({}, { each: true })
  @IsOptional()
  emails?: string[];
}
