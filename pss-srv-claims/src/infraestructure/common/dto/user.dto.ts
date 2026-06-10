import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RolesEnum } from '../enums/rol-type.enum';

export class UserDto {
  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  @IsEnum(RolesEnum)
  role?: RolesEnum;
}
