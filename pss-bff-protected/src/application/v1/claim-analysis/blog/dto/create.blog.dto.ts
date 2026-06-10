import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateBlogDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  observation: string;

  @IsUUID()
  claimId: string;
}
