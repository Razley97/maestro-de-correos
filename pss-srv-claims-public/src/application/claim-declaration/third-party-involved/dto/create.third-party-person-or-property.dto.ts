import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ICreateThirdPartyPersonOrPropertyInformation } from 'src/domain/claim-declaration/third-party-involved/interfaces/create.third-party-person-or-property.interface';

export class CreateThirdPartyPersonOrPropertyInformationDto
  implements ICreateThirdPartyPersonOrPropertyInformation
{
  @IsString()
  @MaxLength(500)
  damageDescription: string;

  @IsString()
  @MaxLength(500)
  @IsString()
  damageDetail: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  @IsOptional()
  contactName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phoneContact?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  @IsOptional()
  additionalNotes?: string;
}
