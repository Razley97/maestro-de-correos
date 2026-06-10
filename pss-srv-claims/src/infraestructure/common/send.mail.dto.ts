import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class SendMailDto {
  @IsString()
  to: string;

  @IsString()
  from: string;

  @IsString()
  @IsOptional()
  bcc?: string;

  @IsString()
  @MaxLength(80)
  subject: string;

  @IsObject()
  @IsOptional()
  context?: any;

  @IsString()
  template: string;

  @IsOptional()
  files?: Array<Express.Multer.File>;
}
