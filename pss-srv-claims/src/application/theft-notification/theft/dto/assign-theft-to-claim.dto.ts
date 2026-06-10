import { IsOptional, IsString, IsUUID } from 'class-validator';

export class AssignTheftToClaimDto {
  @IsUUID()
  claimId: string;

  @IsUUID()
  theftId: string;

  @IsUUID()
  userId: string;

  @IsString()
  role: string;

  @IsOptional()
  @IsString()
  email?: string;
}
