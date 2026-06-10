import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class BodyBlogDto {
  @IsUUID()
  userId: string;

  @IsString()
  role?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  observation: string;

  @IsUUID()
  claimId: string;
}
