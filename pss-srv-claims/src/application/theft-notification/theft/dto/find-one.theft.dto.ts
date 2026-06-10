import { IsUUID } from 'class-validator';

export class FindOneTheftDto {
  @IsUUID()
  id: string;
}
