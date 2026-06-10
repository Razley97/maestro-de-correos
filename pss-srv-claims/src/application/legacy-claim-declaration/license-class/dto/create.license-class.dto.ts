import { IsString, MaxLength } from 'class-validator';

export class CreateLicenseClassDto {
  @IsString()
  @MaxLength(120)
  name: string;
}
