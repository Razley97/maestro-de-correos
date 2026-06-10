import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheService } from 'src/application/cache/cache.service';
import { TheftNotificationMailerService } from 'src/application/theft-notification/mailer/theft-notification-mailer.service';
import { TheftNotificationService } from 'src/application/theft-notification/theft/theft-notification.service';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { TheftNotificationController } from './controllers/theft-notification.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Theft]), HttpModule],
  providers: [
    CommonMailerService,
    TheftNotificationMailerService,
    TheftNotificationService,
    LoggerService,
    _365ApiService,
    CacheService,
  ],
  controllers: [TheftNotificationController],
  exports: [TheftNotificationService],
})
export class TheftNotificationModule {}
