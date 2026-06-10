import { IsOptional, IsString, IsUUID } from 'class-validator';

export class PssParamsDto {
  @IsUUID()
  documentId: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  role: string;

  @IsOptional()
  @IsString()
  WorkerResponsible_PersonnelNumber: string;
}
