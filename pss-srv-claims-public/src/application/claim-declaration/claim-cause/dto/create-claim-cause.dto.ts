import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { CreateClaimTypeDto } from '../../claim-type/dto/create.claim-type.dto';

export class CreateClaimCauseDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  name: string;

  @ValidateNested()
  @Type(() => CreateClaimTypeDto)
  @IsNotEmpty()
  claimType: CreateClaimTypeDto;
}
