import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailRecipientBffService } from 'src/application/v1/mail-master/mail-recipient.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { MailRecipientBffController } from './controllers/mail-recipient.controller';

@Module({
  imports: [HttpModule],
  controllers: [MailRecipientBffController],
  providers: [MailRecipientBffService, LoggerService, ConfigService],
})
export class MailMasterBffModule {}
