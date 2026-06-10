import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ClaimDocumentDto {
  @IsString()
  documentType: string;

  @IsOptional()
  @IsString()
  filename: string | null;

  @IsString()
  url: string;

  @IsBoolean()
  obligatorio: boolean;

  @IsString()
  nombreTitulo: string;

  @IsBoolean()
  isActive: boolean;

  @IsString()
  @IsOptional()
  status: string;
}
