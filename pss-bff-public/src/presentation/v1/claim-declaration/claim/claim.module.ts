import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ClaimCauseService } from 'src/application/v1/claim-declaration/claim/claim-cause.service';
import { ClaimService } from 'src/application/v1/claim-declaration/claim/claim.service';
import { GetCustomerService } from 'src/application/v1/claim-declaration/declarant/get.customer.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ClaimCauseController } from './controllers/claim-cause.controller';
import { ClaimController } from './controllers/claim.controller';
import { DeclarantController } from './controllers/declarant.controller';

@Module({
  imports: [HttpModule],
  controllers: [ClaimController, ClaimCauseController, DeclarantController],
  providers: [
    ClaimService,
    ClaimCauseService,
    PssSrvClaimsService,
    GetCustomerService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
  ],
})
export class ClaimModule {}
