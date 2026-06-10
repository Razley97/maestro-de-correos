import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateThirdPartyPersonOrPropertyInformationDto {
  @IsString()
  @MaxLength(500)
  damageDescription: string;

  @IsString()
  @MaxLength(500)
  damageDetail: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  contactName: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phoneContact: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  additionalNotes: string;
}
