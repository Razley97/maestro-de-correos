import { IsString, MaxLength } from 'class-validator';

export class CreateLicenseTypeDto {
  @IsString()
  @MaxLength(120)
  name: string;
}
