import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';

export class CreateBlogDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  @SanitizeString()
  username: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  @SanitizeString()
  observation: string;

  @IsUUID()
  claimId: string;
}
