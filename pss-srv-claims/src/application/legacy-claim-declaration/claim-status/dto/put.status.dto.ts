import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';

export class PutClaimStatusDto {
  @IsEnum(ClaimStatusEnum)
  statusName: ClaimStatusEnum;

  @IsString()
  @IsOptional()
  @MaxLength(300)
  rejectionReason?: string;
}
