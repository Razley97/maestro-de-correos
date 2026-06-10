import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateClaimTypeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @IsString()
  @MinLength(1)
  @MaxLength(20)
  code: string;
}
