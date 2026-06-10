import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailRecipientService } from 'src/application/mail-master/mail-recipient/mail-recipient.service';
import { MailRecipient } from 'src/domain/mail-master/entities/mail-recipient.entity';
import { NotificationType } from 'src/domain/mail-master/entities/notification-type.entity';
import { RecipientType } from 'src/domain/mail-master/entities/recipient-type.entity';
import { MailRecipientController } from './controllers/mail-recipient.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([MailRecipient, RecipientType, NotificationType]),
  ],
  controllers: [MailRecipientController],
  providers: [MailRecipientService],
  exports: [TypeOrmModule, MailRecipientService],
})
export class MailMasterModule {}
