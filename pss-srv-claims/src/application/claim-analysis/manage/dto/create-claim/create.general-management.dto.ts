import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { ClaimCategoryEnum } from '../../enums/claim-category.enum';

export class CreateGeneralManagementDto {
  @IsBoolean()
  @IsOptional()
  createLegalCase?: boolean;

  @IsEnum(ClaimCategoryEnum)
  @IsOptional()
  claimCategory?: ClaimCategoryEnum;

  @IsBoolean()
  @IsOptional()
  isReceivedExceptionally?: boolean;

  @IsString()
  @MaxLength(500)
  @IsOptional()
  @SanitizeString()
  receivedExceptionallyNote?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  racReservationNumber?: string;

  @IsBoolean()
  @IsOptional()
  authorizedDriver?: boolean;

  @IsBoolean()
  @IsOptional()
  rescuedVehicle?: boolean;

  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  rescuedVehicleDate?: Date;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  rescuedVehicleLocation?: string;
}
