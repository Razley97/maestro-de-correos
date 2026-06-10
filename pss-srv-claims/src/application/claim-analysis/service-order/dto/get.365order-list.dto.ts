import { IsString, MaxLength } from 'class-validator';

export class Get365OrderListDto {
  @IsString()
  @MaxLength(8)
  deviceId: string;
}
