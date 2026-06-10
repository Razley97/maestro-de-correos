import { IsString } from 'class-validator';

export class CreateOsParams {
  @IsString()
  userId: string;
}
