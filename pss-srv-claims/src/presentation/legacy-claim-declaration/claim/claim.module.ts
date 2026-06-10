import { HttpModule } from '@nestjs/axios';
import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClaimCauseService } from 'src/application/legacy-claim-declaration/claim-cause/claim-cause.service';
import { ClaimTypeService } from 'src/application/legacy-claim-declaration/claim-type/dto/claim-type.service';
import { ClaimService } from 'src/application/legacy-claim-declaration/claim/claim.service';
import { ClaimDeclarationMailerService } from 'src/application/legacy-claim-declaration/mailer/claim-declaration-mailer.service';
import { ClaimCause } from 'src/domain/legacy-claim-declaration/claim/entities/claim-cause.entity';
import { ClaimStatus } from 'src/domain/legacy-claim-declaration/claim/entities/claim-status.entity';
import { ClaimType } from 'src/domain/legacy-claim-declaration/claim/entities/claim-type.entity';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ClaimAnalysisModule } from 'src/presentation/claim-analysis/claim-analysis.module';
import { UserModule } from 'src/presentation/user/user.module';
import { ClaimStatusController } from '../../claim-analysis/controllers/claim-status.controller';
import { AddressModule } from '../../location/address.module';
import { DeclarantModule } from '../declarant/declarant.module';
import { DocumentModule } from '../document/document.module';
import { DriverModule } from '../driver/driver.module';
import { PoliceReportModule } from '../police-report/police-report.module';
import { SignageModule } from '../signage/signage.module';
import { ThirdPartyInvolvedManagementModule } from '../third-party-involved/third-party-involved-management.module';
import { VehicleModule } from '../vehicle/vehicle.module';
import { ClaimCauseController } from './claim-cause.controller';
import { ClaimTypeController } from './claim-type.controller';
import { ClaimDeclarationController } from './claim.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Claim, ClaimCause, ClaimStatus, ClaimType]),
    AddressModule,
    PoliceReportModule,
    SignageModule,
    DeclarantModule,
    ThirdPartyInvolvedManagementModule,
    DriverModule,
    VehicleModule,
    DocumentModule,
    forwardRef(() => ClaimAnalysisModule),
    HttpModule,
    UserModule,
  ],
  controllers: [
    ClaimTypeController,
    ClaimCauseController,
    ClaimStatusController,
    ClaimDeclarationController,
  ],
  providers: [
    LoggerService,
    ClaimService,
    ClaimCauseService,
    ClaimTypeService,
    ClaimDeclarationMailerService,
    CommonMailerService,
  ],
  exports: [TypeOrmModule, ClaimService, ClaimCauseService, ClaimTypeService],
})
export class ClaimModule {}
