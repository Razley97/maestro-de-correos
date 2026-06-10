import { IsUUID } from 'class-validator';

export class PutClaimAnalystDto {
  @IsUUID()
  analystId: string;

  @IsUUID()
  claimId: string;
}
