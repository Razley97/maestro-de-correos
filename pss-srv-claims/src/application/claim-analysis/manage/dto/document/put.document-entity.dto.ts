import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class PutDocumentEntityDto {
  @IsOptional()
  @IsString()
  filename?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  state?: boolean;
}
