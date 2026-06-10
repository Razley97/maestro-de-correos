import { MaxLength, MinLength } from 'class-validator';

export class GetClaimDto {
  @MinLength(8)
  @MaxLength(8)
  shortId: string;
}
