import {
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ProjectFolderEnum } from '../enum/projects-folder.enum';
import { TemplatesEnum } from '../enum/template.enum';

export class SendMailDto {
  @IsString()
  to: string;

  @IsString()
  @IsOptional()
  from?: string;

  @IsString()
  @IsOptional()
  bcc?: string;

  @IsString()
  @MaxLength(200)
  subject: string;

  @IsOptional()
  @IsEnum(ProjectFolderEnum)
  projectCode?: string;

  @IsEnum(TemplatesEnum)
  template: TemplatesEnum;

  @IsObject()
  @IsOptional()
  context?: any;

  @IsBoolean()
  @IsOptional()
  backupOrigin?: boolean;
}
