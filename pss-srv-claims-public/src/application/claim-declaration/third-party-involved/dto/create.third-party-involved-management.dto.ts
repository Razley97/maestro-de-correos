import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, ValidateNested } from 'class-validator';
import { CreateThirdPartyInvolvedInformationDto } from './create.third-party-involved-information.dto';

export class CreateThirdPartyInvolvedManagementDto {
  @IsBoolean()
  propertyInvolved: boolean;

  @IsOptional()
  @IsBoolean()
  peopleInjured?: boolean;

  @IsOptional()
  @IsBoolean()
  thirdPartyInformationAvailable?: boolean;

  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => CreateThirdPartyInvolvedInformationDto)
  thirdPartyInvolvedInformation?: CreateThirdPartyInvolvedInformationDto[];
}
