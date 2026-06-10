import { IsUUID } from 'class-validator';

export class FindOneLicenseTypeDto {
  @IsUUID()
  id: string;
}
