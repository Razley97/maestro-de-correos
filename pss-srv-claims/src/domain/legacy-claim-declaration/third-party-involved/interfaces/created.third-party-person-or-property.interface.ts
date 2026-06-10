import { IsString } from 'class-validator';

export class CreatedThirdPartyPersonOrPropertyInformationDto {
  @IsString()
  id: string;
}
