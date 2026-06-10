import { Type } from 'class-transformer';
import { IsEnum, ValidateNested } from 'class-validator';
import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/claim-declaration/claim/enums/claim-status.enum';
import { CreateClaimDto } from '../../claim/dto/create.claim.dto';

export class CreateClaimStatusDto {
  @IsEnum(ClaimStatusEnum)
  name?: ClaimStatusEnum;

  @ValidateNested()
  @Type(() => CreateClaimDto)
  claim: Claim;
}
