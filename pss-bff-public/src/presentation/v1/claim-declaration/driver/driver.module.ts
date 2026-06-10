import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DriverService } from 'src/application/v1/claim-declaration/driver/driver.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { DriverController } from './driver.controller';

@Module({
  imports: [HttpModule],
  controllers: [DriverController],
  providers: [
    DriverService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
    PssSrvClaimsService,
  ],
})
export class DriverModule {}
