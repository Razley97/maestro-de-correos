import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { TransactionStates } from 'src/domain/mailer-backup/enum/transaction-states.enum';
import { LoggerService } from '../../infraestructure/logger/logger.service';
import { MailerBackupService } from '../mailer-backup/mailer-backup.service';
import { SendMailDto } from './dto/send.mail.dto';

@Injectable()
export class CommonMailerService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly loggerService: LoggerService,
    private readonly mailerBackup: MailerBackupService,
  ) {}

  public async send(
    {
      to,
      subject,
      template,
      projectCode = null,
      context = {},
      from = 'noreply@gamaleasing.cl',
      bcc = '',
      backupOrigin = false,
    }: SendMailDto,
    files?: Array<Express.Multer.File>,
  ) {
    const parsedContext = this.parseContext(context);

    if (!files) {
      try {
        await this.mailerService.sendMail({
          to: to,
          from: from,
          bcc,
          subject: subject,
          template: projectCode
            ? `${projectCode}/${template}.hbs`
            : `${template}.hbs`,
          context: parsedContext,
        });

        if (!backupOrigin) {
          await this.mailerBackup.save({
            projectCode: projectCode ?? 'pss',
            template,
            state: TransactionStates.SENT,
            to,
            from,
            bcc,
            subject,
            context,
          });
        }
      } catch (error) {
        console.log(error);
        if (!backupOrigin) {
          await this.mailerBackup.save({
            projectCode: projectCode ?? 'pss',
            template,
            state: TransactionStates.ERROR_SENDING,
            to,
            from,
            bcc,
            subject,
            context,
          });

          this.loggerService.customInfo('CommonMailerService.send', {
            message: 'Error al enviar, almacenado en backup',
          });
        }
        return { success: false };
      }

      return { success: true };
    }

    const bufferFiles = files.map((file) => ({
      filename: file.originalname,
      content: file.buffer,
      encoding: 'base64',
      contentType: file.mimetype,
    }));

    try {
      await this.mailerService.sendMail({
        to: to,
        from: from,
        bcc,
        subject: subject,
        template: projectCode
          ? `${projectCode}/${template}.hbs`
          : `${template}.hbs`,
        context: parsedContext,
        attachments: bufferFiles,
      });

      if (!backupOrigin) {
        await this.mailerBackup.save({
          projectCode: projectCode ?? 'pss',
          template,
          state: TransactionStates.SENT,
          to,
          from,
          bcc,
          subject,
          context,
        });
      }
    } catch (error) {
      console.log(error);
      if (!backupOrigin) {
        await this.mailerBackup.save({
          projectCode: projectCode ?? 'pss',
          template,
          state: TransactionStates.ERROR_SENDING,
          to,
          from,
          bcc,
          subject,
          context,
        });

        this.loggerService.customInfo('CommonMailerService.send', {
          message: 'Error al enviar, almacenado en backup',
        });
      }
      return { success: false };
    }

    return { success: true };
  }

  private parseContext(context: any) {
    if (typeof context === 'string') {
      try {
        return JSON.parse(context);
      } catch (error) {
        console.warn(
          'La propiedad context es una cadena, pero no es un JSON válido:',
          error,
        );
        return context;
      }
    }
    return context;
  }
}
