import { IsString } from 'class-validator';

export class DeleteS3ObjectDto {
  @IsString()
  key: string;
}
