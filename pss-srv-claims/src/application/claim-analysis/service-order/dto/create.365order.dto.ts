import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { ClaimWarrantyEnum } from '../../dashboard/enums/claim-analysis.enum';

export class Create365OrderListDto {
  @IsString()
  @MaxLength(8)
  @IsNotEmpty()
  deviceId: string;

  @IsString()
  @IsOptional()
  claimId?: string;

  @IsString()
  @MaxLength(20)
  // @Validate(RutValidator)
  @IsNotEmpty()
  customerIdentityNumber: string;

  @IsString()
  @MaxLength(30)
  @IsOptional()
  osGroup: string;

  @IsEnum(ClaimWarrantyEnum)
  @IsNotEmpty()
  warrantyClaim: ClaimWarrantyEnum;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  @SanitizeString()
  comments: string;

  @IsString()
  @IsOptional()
  userPersonalNumber: string;
}
