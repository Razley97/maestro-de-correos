import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { CommuneService } from 'src/application/v1/location/commune.service';
import { RegionService } from 'src/application/v1/location/region.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { LocationController } from './controllers/location.controller';

@Module({
  imports: [HttpModule],
  controllers: [LocationController],
  providers: [
    RegionService,
    CommuneService,
    ApiKeyGuard,
    CryptoJsService,
    PssSrvClaimsService,
    LoggerService,
  ],
})
export class LocationModule {}
