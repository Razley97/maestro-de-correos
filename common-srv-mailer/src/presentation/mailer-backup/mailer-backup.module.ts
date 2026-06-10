import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailerBackupService } from 'src/application/mailer-backup/mailer-backup.service';
import { Transaction } from 'src/domain/mailer-backup/transaction.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { CommonMailerModule } from '../common-mailer/common-mailer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction]),
    forwardRef(() => CommonMailerModule),
  ],
  providers: [MailerBackupService, LoggerService],
  exports: [MailerBackupService, TypeOrmModule],
})
export class MailerBackupModule {}
