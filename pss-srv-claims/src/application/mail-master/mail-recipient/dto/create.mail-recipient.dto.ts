import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateMailRecipientDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  @Matches(/^[a-zA-ZáéíóúñÁÉÍÓÚÑüÜ\s\-'\.]+$/, {
    message: 'fullName contains invalid characters',
  })
  @ApiProperty({
    description: 'Full name of the recipient',
    example: 'Juan Perez',
  })
  fullName: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  @Matches(/^[^\r\n\0]+$/, {
    message: 'email contains invalid control characters',
  })
  @ApiProperty({
    description: 'Email address',
    example: 'juan.perez@example.com',
  })
  email: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?\d{7,15}$/, {
    message: 'phoneNumber must be a valid phone number (E.164 format)',
  })
  @ApiProperty({
    description: 'Phone number in E.164 format',
    example: '+56912345678',
    required: false,
  })
  phoneNumber?: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Recipient type ID',
    example: 'uuid',
  })
  recipientTypeId: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  @ApiProperty({
    description: 'Array of notification type IDs',
    example: ['uuid1', 'uuid2'],
  })
  notificationTypeIds: string[];
}
