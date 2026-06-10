import { Module } from '@nestjs/common';
import { BlogSeedService } from 'src/application/seed/claim-analysis/blog/blog.seed.service';
import { GeneralManagementSeedService } from 'src/application/seed/claim-analysis/generalManagement/general-management.seed.service';
import { ServiceOrderSeedService } from 'src/application/seed/claim-analysis/service-order/service-order.seed.service';
import { TotalLossSeedService } from 'src/application/seed/claim-analysis/totalLossAnalysis/total-loss-analysis.seed.service';
import { ClaimCausesSeedService } from 'src/application/seed/legacy-claim-declaration/claim-cause/claim-cause.seed.service';
import { ClaimStatusSeedService } from 'src/application/seed/legacy-claim-declaration/claim-status/claim-status.seed.service';
import { ClaimTypesSeedService } from 'src/application/seed/legacy-claim-declaration/claim-type/claim-type.seed.service';
import { ClaimSeedService } from 'src/application/seed/legacy-claim-declaration/claims/claim.seed.service';
import { DeclarantSeedService } from 'src/application/seed/legacy-claim-declaration/declarants/declarant.seed.service';
import { DocumentSeedService } from 'src/application/seed/legacy-claim-declaration/document/document.seed.service';
import { DriverSeedService } from 'src/application/seed/legacy-claim-declaration/driver/driver.seed.service';
import { JudicialCourtSeedService } from 'src/application/seed/legacy-claim-declaration/judicial-court/judicial-court.seed.service';
import { LicenseClassSeedService } from 'src/application/seed/legacy-claim-declaration/license-class/license-class.seed.service';
import { LicenseTypeSeedService } from 'src/application/seed/legacy-claim-declaration/license-type/license-type.seed.service';
import { PoliceReportSeedService } from 'src/application/seed/legacy-claim-declaration/police-report/police-report.seed.service';
import { SignageSeedService } from 'src/application/seed/legacy-claim-declaration/signage/signage.seed.service';
import { ThirdPartyInvolvedSeedService } from 'src/application/seed/legacy-claim-declaration/third-party-involved/third-party-involved.seed.service';
import { VehicleSeedService } from 'src/application/seed/legacy-claim-declaration/vehicle/vehicle.seed.service';
import { AddressSeedService } from 'src/application/seed/location/address/address.seed.service';
import { RegionCommuneSeedService } from 'src/application/seed/location/region-commune/region-commune.seed.service';
import { SeedService } from 'src/application/seed/seed.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ClaimAnalysisModule } from '../claim-analysis/claim-analysis.module';
import { ClaimModule } from '../legacy-claim-declaration/claim/claim.module';
import { DeclarantModule } from '../legacy-claim-declaration/declarant/declarant.module';
import { DocumentModule } from '../legacy-claim-declaration/document/document.module';
import { DriverModule } from '../legacy-claim-declaration/driver/driver.module';
import { JudicialCourtModule } from '../legacy-claim-declaration/judicial-court/judicial-court.module';
import { PoliceReportModule } from '../legacy-claim-declaration/police-report/police-report.module';
import { SignageModule } from '../legacy-claim-declaration/signage/signage.module';
import { ThirdPartyInvolvedManagementModule } from '../legacy-claim-declaration/third-party-involved/third-party-involved-management.module';
import { VehicleModule } from '../legacy-claim-declaration/vehicle/vehicle.module';
import { AddressModule } from '../location/address.module';
import { ServiceOrderModule } from '../service-order/service-order.module';
import { SeedController } from './seed.controller';

@Module({
  imports: [
    AddressModule,
    JudicialCourtModule,
    ClaimModule,
    DriverModule,
    PoliceReportModule,
    SignageModule,
    DeclarantModule,
    DocumentModule,
    ThirdPartyInvolvedManagementModule,
    VehicleModule,
    ClaimAnalysisModule,
    ServiceOrderModule,
  ],
  controllers: [SeedController],
  providers: [
    LoggerService,
    SeedService,
    DeclarantSeedService,
    RegionCommuneSeedService,
    LicenseClassSeedService,
    LicenseTypeSeedService,
    AddressSeedService,
    JudicialCourtSeedService,
    PoliceReportSeedService,
    ClaimSeedService,
    ClaimCausesSeedService,
    SignageSeedService,
    ClaimStatusSeedService,
    DocumentSeedService,
    ThirdPartyInvolvedSeedService,
    DriverSeedService,
    VehicleSeedService,
    ClaimTypesSeedService,
    BlogSeedService,
    GeneralManagementSeedService,
    ServiceOrderSeedService,
    TotalLossSeedService,
  ],
})
export class SeedModule {}
