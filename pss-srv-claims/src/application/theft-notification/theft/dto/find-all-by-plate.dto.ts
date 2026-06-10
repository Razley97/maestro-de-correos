import { IsString, MaxLength } from 'class-validator';

export class FindAllByPlateDto {
  @IsString()
  @MaxLength(8)
  deviceId: string;
}
