import { IsString } from 'class-validator';

export class CreatedThirdPartyVehicleInformationDto {
  @IsString()
  id: string;
}
