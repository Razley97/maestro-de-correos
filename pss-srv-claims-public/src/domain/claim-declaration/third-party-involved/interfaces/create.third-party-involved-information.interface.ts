import { DamageTypeEnum } from '../enum/damage-type.enum';

export interface ICreateThirdPartyInvolvedInformation {
  damageType?: DamageTypeEnum;
  thirdPartyInvolvedId: string;
  thirdPartyVehicleInformationId?: string;
  thirdPartyPersonOrPropertyInformationId?: string;
}
