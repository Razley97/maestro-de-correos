import { IsOptional, IsString, IsUUID } from 'class-validator';

export class GetClaimDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsUUID()
  @IsOptional()
  userId?: string;
}
