import { IsString, IsUUID } from 'class-validator';

export class Getbase64DocumentCodeDto {
  @IsString()
  documentId: string;

  @IsUUID()
  claimId: string;
}
