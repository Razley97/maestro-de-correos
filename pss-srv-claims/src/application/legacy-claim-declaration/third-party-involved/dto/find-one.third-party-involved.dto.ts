import { IsUUID } from 'class-validator';

export class FindOneThirdPartyInvolvedDto {
  @IsUUID()
  id: string;
}
