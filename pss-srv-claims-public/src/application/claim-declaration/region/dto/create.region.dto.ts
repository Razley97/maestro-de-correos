import { IsString, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateRegionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  regionName: string;
}
