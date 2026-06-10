import { Transform } from 'class-transformer';
import {
    IsDateString,
    IsEnum,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { ClaimTypeEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-type-enum';
import { BasePaginationDto } from 'src/infraestructure/common/base.pagination.dto';
import { ClaimWarrantyEnum } from '../enums/claim-analysis.enum';

export const formatDateToISO = (dateString: string) => {
  const [day, month, year] = dateString.split('-');
  return new Date(`${year}-${month}-${day}`).toISOString().slice(0, 10); // Esto garantiza que solo tengas la fecha en formato ISO
};

export class ClaimPaginationDto extends BasePaginationDto {
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => formatDateToISO(value))
  fromDate?: Date;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => formatDateToISO(value))
  untilDate?: Date;

  @IsOptional()
  @IsEnum(ClaimTypeEnum)
  claimType?: ClaimTypeEnum;

  @IsOptional()
  @IsEnum(ClaimWarrantyEnum)
  claimWarranty?: ClaimWarrantyEnum;

  @IsOptional()
  @IsEnum(ClaimStatusEnum)
  @IsOptional()
  claimStatus?: ClaimStatusEnum;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  // @Matches(REGEX.SPECIAL_CHARACTERS_RULE, {
  //   message: MESSAGE.SPECIAL_CHARACTERS_MESSAGE,
  // })
  contractSupervisor?: string;

  @IsUUID()
  @IsOptional()
  analystId?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  userId?: string;
}
