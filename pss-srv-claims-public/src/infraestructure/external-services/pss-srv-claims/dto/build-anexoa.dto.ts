import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class BuildAnexoADto {
  @IsString()
  claimId: string;

  @IsBoolean()
  @IsOptional()
  build?: boolean;

  @IsBoolean()
  @IsOptional()
  docs?: boolean;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  filename?: string;
}
