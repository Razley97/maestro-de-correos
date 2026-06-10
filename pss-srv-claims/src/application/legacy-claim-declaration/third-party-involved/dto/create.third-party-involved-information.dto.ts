import { Type } from 'class-transformer';
import { IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { DamageTypeEnum } from '../../../../domain/legacy-claim-declaration/third-party-involved/enum/damage-type.enum';
import { CreateThirdPartyPersonOrPropertyInformationDto } from './create.third-party-person-or-property.dto';
import { CreateThirdPartyVehicleInformationDto } from './create.third-party-vehicle.dto';

export class CreateThirdPartyInvolvedInformationDto {
  @IsOptional()
  @IsEnum(DamageTypeEnum)
  damageType?: DamageTypeEnum;

  @ValidateNested()
  @IsOptional()
  @Type(() => CreateThirdPartyVehicleInformationDto)
  thirdPartyVehicleInformation?: CreateThirdPartyVehicleInformationDto;

  @ValidateNested()
  @IsOptional()
  @Type(() => CreateThirdPartyPersonOrPropertyInformationDto)
  thirdPartyPersonOrPropertyInformation?: CreateThirdPartyPersonOrPropertyInformationDto;
}
