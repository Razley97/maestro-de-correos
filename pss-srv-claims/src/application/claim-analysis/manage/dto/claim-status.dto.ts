import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { CreateClaimDto } from '../../../legacy-claim-declaration/claim/dto/create.claim.dto';

export class CreateClaimStatusDto {
  @IsEnum(ClaimStatusEnum)
  name: ClaimStatusEnum;

  @IsString()
  @IsOptional()
  @SanitizeString()
  rejectionReason?: string;

  @ValidateNested()
  @Type(() => CreateClaimDto)
  claim: Claim;
}
