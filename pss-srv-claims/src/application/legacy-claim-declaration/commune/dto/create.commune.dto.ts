import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommuneDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  communeName: string;
}
