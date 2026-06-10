import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { SignageService } from 'src/application/v1/claim-declaration/signage/signage.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { SignageController } from './signage.controller';

@Module({
  imports: [HttpModule],
  controllers: [SignageController],
  providers: [
    SignageService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
    PssSrvClaimsService,
  ],
})
export class SignageModule {}
