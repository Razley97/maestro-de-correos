import { IsUUID } from 'class-validator';

export class FindOneDriverDto {
  @IsUUID()
  id: string;
}
