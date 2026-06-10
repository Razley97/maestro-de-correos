import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, Max, Min } from 'class-validator';

export enum OrderByEnum {
  ASC = 'ASC',
  DESC = 'DESC',
}

export abstract class BasePaginationDto {
  @IsOptional()
  @Min(0)
  @Max(50)
  @Type(() => Number)
  @ApiProperty({
    description: 'Pagination page size',
    required: false,
    example: 7,
  })
  limit?: number;

  @IsOptional()
  @Min(0)
  @Type(() => Number)
  @ApiProperty({
    description: 'Pagination page number',
    required: false,
    example: 1,
  })
  page?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'keyword params',
    example: '66666666-6',
    required: false,
  })
  keyword?: string;

  @IsOptional()
  @IsString()
  @IsEnum(OrderByEnum)
  @ApiProperty({
    description: 'Order by direction',
    example: 'DESC',
    required: false,
  })
  orderBy?: OrderByEnum;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Order by property',
    example: 'createdAt',
    required: false,
  })
  orderByProperty?: string;
}
