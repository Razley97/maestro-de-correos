import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheService } from 'src/application/cache/cache.service';
import { ClaimCauseService } from 'src/application/claim-declaration/claim-cause/claim-cause.service';
import { ClaimStatusService } from 'src/application/claim-declaration/claim-status/claim-status.service';
import { ClaimTypeService } from 'src/application/claim-declaration/claim-type/claim-type.service';
import { ClaimService } from 'src/application/claim-declaration/claim/claim.service';
import { ClaimDeclarationMailerService } from 'src/application/claim-declaration/mailer/claim-declaration-mailer.service';
import { TheftService } from 'src/application/claim-declaration/theft/theft.service';
import { ClaimCause } from 'src/domain/claim-declaration/claim/entities/claim-cause.entity';
import { ClaimStatus } from 'src/domain/claim-declaration/claim/entities/claim-status.entity';
import { ClaimType } from 'src/domain/claim-declaration/claim/entities/claim-type.entity';
import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { CryptoJsService } from 'src/external-services/crypto-js/crypto-js.service';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { GamaSharepointService } from 'src/infraestructure/external-services/gama-sharepoint/gama.sharepoint.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims/pss-srv-claims.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { TheftNotificationModule } from 'src/presentation/theft-notification/theft-notification.module';
import { UserModule } from 'src/presentation/user/user.module';
import { AddressModule } from '../../location/address.module';
import { DeclarantModule } from '../declarant/declarant.module';
import { DocumentModule } from '../document/document.module';
import { DriverModule } from '../driver/driver.module';
import { PoliceReportModule } from '../police-report/police-report.module';
import { SignageModule } from '../signage/signage.module';
import { ThirdPartyInvolvedManagementModule } from '../third-party-involved/third-party-involved-management.module';
import { VehicleModule } from '../vehicle/vehicle.module';
import { ClaimCauseController } from './controllers/claim-cause.controller';
import { ClaimMailerController } from './controllers/claim-mailer.controller';
import { ClaimTypeController } from './controllers/claim-type.controller';
import { ClaimDeclarationController } from './controllers/claim.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Claim,
      ClaimCause,
      ClaimStatus,
      ClaimType,
      Theft,
    ]),
    AddressModule,
    PoliceReportModule,
    SignageModule,
    DeclarantModule,
    ThirdPartyInvolvedManagementModule,
    DriverModule,
    VehicleModule,
    DocumentModule,
    HttpModule,
    UserModule,
    TheftNotificationModule,
  ],
  controllers: [
    ClaimTypeController,
    ClaimCauseController,
    ClaimDeclarationController,
    ClaimMailerController,
  ],
  providers: [
    LoggerService,
    ClaimService,
    ClaimStatusService,
    ClaimCauseService,
    ClaimTypeService,
    ClaimDeclarationMailerService,
    CommonMailerService,
    _365ApiService,
    GamaSharepointService,
    TheftService,
    PssSrvClaimsService,
    CryptoJsService,
    CacheService,
  ],
  exports: [TypeOrmModule, ClaimService, ClaimCauseService, ClaimTypeService],
})
export class ClaimModule {}
