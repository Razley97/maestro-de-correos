import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { BasePaginationDto } from 'src/infraestructure/common/base.pagination.dto';

export class MailRecipientPaginationDto extends BasePaginationDto {
  @IsOptional()
  @IsUUID()
  @ApiProperty({
    description: 'Filter by recipient type ID',
    required: false,
  })
  recipientTypeId?: string;

  @IsOptional()
  @IsUUID()
  @ApiProperty({
    description: 'Filter by notification type ID',
    required: false,
  })
  notificationTypeId?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  @ApiProperty({
    description: 'Filter by active status',
    required: false,
  })
  isActive?: boolean;
}
