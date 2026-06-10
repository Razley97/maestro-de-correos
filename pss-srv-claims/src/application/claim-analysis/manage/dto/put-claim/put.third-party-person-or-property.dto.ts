import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class PutThirdPartyPersonOrPropertyInformationDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  id?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  damageDescription?: string;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  damageDetail?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  @IsOptional()
  @SanitizeString()
  contactName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @IsOptional()
  phoneContact?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  additionalNotes?: string;
}
