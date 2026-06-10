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
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { ClaimWarrantyEnum } from '../enums/claim-analysis.enum';
import { formatDateToISO } from './claim.pagination.dto';

export class GetClaimsReportDto {
  @IsUUID()
  userId: string;

  @IsString()
  @SanitizeString()
  role: string;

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
  @SanitizeString()
  contractSupervisor?: string;

  @IsUUID()
  @IsOptional()
  analystId?: string;

  @IsOptional()
  @IsString()
  @SanitizeString()
  keyword?: string;
}
