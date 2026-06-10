import { IsUUID } from 'class-validator';

export class FindOneLicenseClassDto {
  @IsUUID()
  id: string;
}
