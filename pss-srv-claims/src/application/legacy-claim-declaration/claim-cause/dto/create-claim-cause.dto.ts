import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateClaimTypeDto } from '../../claim-type/dto/create.claim-type.dto';

export class CreateClaimCauseDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @ValidateNested()
  @Type(() => CreateClaimTypeDto)
  @IsNotEmpty()
  claimType: CreateClaimTypeDto;
}
