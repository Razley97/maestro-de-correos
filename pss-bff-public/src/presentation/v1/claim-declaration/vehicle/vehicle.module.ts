import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { VehicleService } from 'src/application/v1/claim-declaration/vehicle/vehicle.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { VehicleController } from './vehicle.controller';

@Module({
  imports: [HttpModule],
  controllers: [VehicleController],
  providers: [
    VehicleService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
    PssSrvClaimsService,
  ],
})
export class VehicleModule {}
