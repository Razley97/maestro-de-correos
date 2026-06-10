import { IsString } from 'class-validator';

export class CreatedThirdPartyDto {
  @IsString()
  id: string;
}
