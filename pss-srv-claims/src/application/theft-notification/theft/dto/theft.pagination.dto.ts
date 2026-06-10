import { Transform } from 'class-transformer';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { BasePaginationDto } from 'src/infraestructure/common/base.pagination.dto';

export class TheftPaginationDto extends BasePaginationDto {
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) =>
    value === 'undefined' || value === '' ? undefined : value,
  )
  startDate?: string;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) =>
    value === 'undefined' || value === '' ? undefined : value,
  )
  endDate?: string;

  @IsOptional()
  @IsString()
  // @Matches(REGEX.SPECIAL_CHARACTERS_RULE, {
  //   message: MESSAGE.SPECIAL_CHARACTERS_MESSAGE,
  // })
  contractSupervisorName?: string;

  @IsOptional()
  @IsString()
  patent?: string;
}
