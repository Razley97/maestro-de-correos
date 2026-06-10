import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class SendPreventiveMailDto {
  @IsString()
  claimId: string;

  @IsBoolean()
  @IsOptional()
  build?: boolean;

  @IsBoolean()
  @IsOptional()
  docs?: boolean;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  filename?: string;

  @IsArray({ each: true })
  @IsString()
  @IsOptional()
  @SanitizeString()
  excludes?: string[] | null;
}
