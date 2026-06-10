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
  customerName: string;

  @IsString()
  @MaxLength(15)
  @Validate(RutValidator)
  customerIdentityNumber: string;

  @IsString()
  @MaxLength(15)
  @Validate(RutValidator)
  declarantIdentityNumber: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  declarantFullName?: string;

  @IsString()
  @MaxLength(20)
  phoneNumber: string;

  @IsArray()
  @IsString({ each: true })
  @IsEmail({}, { each: true })
  emails: string[];
}
