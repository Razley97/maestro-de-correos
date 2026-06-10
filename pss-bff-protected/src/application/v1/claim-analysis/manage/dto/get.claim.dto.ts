import { IsOptional, IsString, IsUUID } from 'class-validator';

export class GetClaimDto {
  @IsUUID()
  id: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsOptional()
  @IsString()
  WorkerResponsible_PersonnelNumber: string;
}
