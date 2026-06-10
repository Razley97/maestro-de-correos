import { IsOptional, IsString } from 'class-validator';

export class PublicDocumentQueryDto {
  @IsString()
  accessKey: string;

  @IsString()
  @IsOptional()
  type?: string;
}
