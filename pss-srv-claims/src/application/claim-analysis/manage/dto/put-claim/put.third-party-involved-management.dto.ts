import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PutThirdPartyInvolvedInformationDto } from './put.third-party-involved-information.dto';

export class PutThirdPartyInvolvedManagementDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  id?: string;

  @IsBoolean()
  @IsOptional()
  propertyInvolved?: boolean;

  @IsOptional()
  @IsBoolean()
  peopleInjured?: boolean;

  @IsOptional()
  @IsBoolean()
  thirdPartyInformationAvailable?: boolean;

  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => PutThirdPartyInvolvedInformationDto)
  thirdPartyInvolvedInformation?: PutThirdPartyInvolvedInformationDto[];
}
