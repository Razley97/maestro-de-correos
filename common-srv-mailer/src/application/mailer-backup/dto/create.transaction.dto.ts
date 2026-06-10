import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { TransactionStates } from 'src/domain/mailer-backup/enum/transaction-states.enum';

export class CreateTransactionDto {
  @IsString()
  @IsOptional()
  to?: string;

  @IsString()
  @IsOptional()
  from?: string;

  @IsString()
  @IsOptional()
  bcc?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  projectCode?: string;

  @IsString()
  @IsOptional()
  template?: string;

  @IsObject()
  @IsOptional()
  context?: any;

  @IsEnum(TransactionStates)
  @IsOptional()
  state?: TransactionStates;
}
