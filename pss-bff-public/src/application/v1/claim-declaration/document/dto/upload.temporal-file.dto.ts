import { IsString, MaxLength } from 'class-validator';

export class TemporalUploadDto {
  @IsString()
  @MaxLength(20)
  filename: string;

  @IsString()
  @MaxLength(10)
  documentType: string;
}
