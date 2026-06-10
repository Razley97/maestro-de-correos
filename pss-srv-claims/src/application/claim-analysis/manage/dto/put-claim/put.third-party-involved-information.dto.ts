import { Type } from 'class-transformer';
import {
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { DamageTypeEnum } from 'src/domain/legacy-claim-declaration/third-party-involved/enum/damage-type.enum';
import { PutThirdPartyPersonOrPropertyInformationDto } from './put.third-party-person-or-property.dto';
import { PutThirdPartyVehicleInformationDto } from './put.third-party-vehicle.dto';

export class PutThirdPartyInvolvedInformationDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  id?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  thirdPartyInvolvedId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  thirdPartyPersonOrPropertyInformationId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  thirdPartyVehicleInformationId?: string;

  @IsOptional()
  @IsEnum(DamageTypeEnum)
  damageType?: DamageTypeEnum;

  @ValidateNested()
  @IsOptional()
  @Type(() => PutThirdPartyVehicleInformationDto)
  thirdPartyVehicleInformation?: PutThirdPartyVehicleInformationDto;

  @ValidateNested()
  @IsOptional()
  @Type(() => PutThirdPartyPersonOrPropertyInformationDto)
  thirdPartyPersonOrPropertyInformation?: PutThirdPartyPersonOrPropertyInformationDto;
}
