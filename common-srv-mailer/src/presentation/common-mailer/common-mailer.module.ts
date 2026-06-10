import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { forwardRef, Module } from '@nestjs/common';
import { SES } from 'aws-sdk';
import { CommonMailerService } from 'src/application/common-mailer/common-mailer.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { MailerBackupModule } from '../mailer-backup/mailer-backup.module';
import { CommonMailerController } from './controllers/common-mailer.controller';

@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: async () => ({
        transport: {
          SES: new SES({
            apiVersion: '2010-12-01',
            region: 'us-east-1',
          }),
        },
        defaults: {
          from: '"Gama Leasing" <noreply@gamaleasing.cl>',
        },
        template: {
          dir: __dirname + '/templates',
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
          inlineCss: {
            applyStyleTags: true,
            applyLinkTags: true,
            removeStyleTags: true,
            removeLinkTags: true,
          },
        },
      }),
    }),
    forwardRef(() => MailerBackupModule),
  ],
  providers: [LoggerService, CommonMailerService],
  controllers: [CommonMailerController],
  exports: [CommonMailerService],
})
export class CommonMailerModule {}
