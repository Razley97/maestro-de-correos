import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class UpdateMailRecipientDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  @Matches(/^[a-zA-ZáéíóúñÁÉÍÓÚÑüÜ\s\-'\.]+$/, {
    message: 'fullName contains invalid characters',
  })
  @ApiProperty({
    description: 'Full name of the recipient',
    required: false,
  })
  fullName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  @Matches(/^[^\r\n\0]+$/, {
    message: 'email contains invalid control characters',
  })
  @ApiProperty({
    description: 'Email address',
    required: false,
  })
  email?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?\d{7,15}$/, {
    message: 'phoneNumber must be a valid phone number (E.164 format)',
  })
  @ApiProperty({
    description: 'Phone number',
    required: false,
  })
  phoneNumber?: string;

  @IsOptional()
  @IsUUID()
  @ApiProperty({
    description: 'Recipient type ID',
    required: false,
  })
  recipientTypeId?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  @ApiProperty({
    description: 'Array of notification type IDs',
    required: false,
  })
  notificationTypeIds?: string[];

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Active status',
    required: false,
  })
  isActive?: boolean;
}
