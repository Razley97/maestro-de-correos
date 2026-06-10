import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { TransactionStates } from 'src/domain/mailer-backup/enum/transaction-states.enum';
import { Transaction } from 'src/domain/mailer-backup/transaction.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CommonMailerService } from '../common-mailer/common-mailer.service';
import { TemplatesEnum } from '../common-mailer/enum/template.enum';
import { CreateTransactionDto } from './dto/create.transaction.dto';

@Injectable()
export class MailerBackupService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @Inject(forwardRef(() => CommonMailerService))
    private readonly commonMailerService: CommonMailerService,

    private readonly loggerService: LoggerService,
  ) {}

  create(createTransactionDto: CreateTransactionDto) {
    return this.transactionRepository.create(createTransactionDto);
  }

  async save(createTransactionDto: CreateTransactionDto) {
    try {
      this.loggerService.customInfo(
        `MailerBackupService.save`,
        createTransactionDto,
      );
      await this.transactionRepository.save(createTransactionDto);
    } catch (error) {
      this.loggerService.customError(
        `MailerBackupService.save`,
        createTransactionDto,
      );
    }
  }

  @Cron('0 9 * * *')
  async sendUnsentEmails() {
    this.loggerService.customInfo(`MailerBackupService.sendUnsentEmails`, {
      message: 'START JOB',
    });

    const unsentEmailList = await this.transactionRepository.find({
      where: { state: TransactionStates.ERROR_SENDING },
    });

    this.loggerService.customInfo(
      `MailerBackupService.sendUnsentEmails`,
      unsentEmailList,
    );

    for (const {
      id,
      to,
      context,
      projectCode,
      subject,
      template,
      attempts,
    } of unsentEmailList) {
      try {
        await this.commonMailerService.send({
          backupOrigin: true,
          to,
          context,
          projectCode,
          subject,
          template: template as TemplatesEnum,
        });

        await this.transactionRepository.update(
          { id },
          { state: TransactionStates.SENT, attempts: attempts + 1 },
        );
      } catch (error) {
        this.loggerService.customError(`MailerBackupService.sendUnsentEmails`, {
          error: JSON.stringify({ error }),
        });

        if (attempts + 1 >= 3) {
          await this.transactionRepository.update(
            { id },
            { state: TransactionStates.ABORTED, attempts: attempts + 1 },
          );
        } else {
          await this.transactionRepository.update(
            { id },
            { attempts: attempts + 1 },
          );
        }
      }
    }

    this.loggerService.customInfo(`MailerBackupService.sendUnsentEmails`, {
      message: 'END JOB',
    });
  }
}
