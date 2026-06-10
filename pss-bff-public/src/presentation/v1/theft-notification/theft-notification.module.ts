import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TheftNotificationService } from 'src/application/v1/theft-notification/theft-notification.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { TheftNotificationController } from './controllers/theft-notification.controller';

@Module({
  imports: [HttpModule],
  controllers: [TheftNotificationController],
  providers: [
    PssSrvClaimsService,
    TheftNotificationService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
  ],
})
export class TheftNotificationModule {}
