import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheService } from 'src/application/cache/cache.service';
import { AnalystService } from 'src/application/claim-analysis/analyst/analyst.service';
import { ClaimBlogService } from 'src/application/claim-analysis/blog/claim-blog.service';
import { ClaimDashboardService } from 'src/application/claim-analysis/dashboard/claim-dashboard.service';
import { ClaimMailerService } from 'src/application/claim-analysis/mailer/claim-mailer.service';
import { ClaimFindService } from 'src/application/claim-analysis/manage/services/claim-find.service';
import { ClaimManageService } from 'src/application/claim-analysis/manage/services/claim-manage.service';
import { ClaimStatusService } from 'src/application/claim-analysis/manage/services/claim-status.service';
import { DocumentManageService } from 'src/application/claim-analysis/manage/services/document-manage.service';
import { FindVehicleByPlateService } from 'src/application/claim-analysis/manage/services/find-vehicle-by-plate.service';
import { GeneralManagementService } from 'src/application/claim-analysis/manage/services/general-management.service';
import { TotalLossService } from 'src/application/claim-analysis/manage/services/total-loss.service';
import { Blog } from 'src/domain/claim-analysis/entities/blog.entity';
import { GeneralManagement } from 'src/domain/claim-analysis/entities/generalManagement.entity';
import { TotalLossAnalysis } from 'src/domain/claim-analysis/entities/totalLossAnalysis.entity';
import { LicenseClass } from 'src/domain/legacy-claim-declaration/license-class.entity';
import { LicenseType } from 'src/domain/legacy-claim-declaration/license-type.entity';
import { Commune } from 'src/domain/legacy-claim-declaration/location/commune.entity';
import { Signage } from 'src/domain/legacy-claim-declaration/signage.entity';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto-js/crypto-js.service';
import { GamaSharepointService } from 'src/infraestructure/external-services/gama-sharepoint/gama.sharepoint.service';
import { PdfKitService } from 'src/infraestructure/external-services/pdfkit/pdfkit.service';
import { PssClaimPublicService } from 'src/infraestructure/external-services/pss-srv-claims-public/pss-srv-claims-public.service';
import { LoggerService } from '../../infraestructure/logger/logger.service';
import { ClaimModule } from '../legacy-claim-declaration/claim/claim.module';
import { DocumentModule } from '../legacy-claim-declaration/document/document.module';
import { PoliceReportModule } from '../legacy-claim-declaration/police-report/police-report.module';
import { ServiceOrderModule } from '../service-order/service-order.module';
import { UserModule } from '../user/user.module';
import { ClaimAnalystController } from './controllers/claim-analyst.controller';
import { ClaimBlogController } from './controllers/claim-blog.controller';
import { ClaimDashboardController } from './controllers/claim-dashboard.controller';
import { ClaimMailerController } from './controllers/claim-mailer.controller';
import { ClaimManagementController } from './controllers/claim-manage.controller';
import { ClaimStatusController } from './controllers/claim-status.controller';
import { DocumentManageController } from './controllers/document-manage.controller';
import { TotalLossController } from './controllers/total-loss.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Blog,
      GeneralManagement,
      TotalLossAnalysis,
      Signage,
      LicenseClass,
      LicenseType,
      Commune,
    ]),
    ClaimModule,
    HttpModule,
    ServiceOrderModule,
    DocumentModule,
    PoliceReportModule,
    UserModule,
  ],
  providers: [
    _365ApiService,
    LoggerService,
    ClaimDashboardService,
    ClaimBlogService,
    TotalLossService,
    ClaimStatusService,
    DocumentManageService,
    CommonMailerService,
    CommonDocsService,
    GeneralManagementService,
    ClaimMailerService,
    ClaimManageService,
    ClaimFindService,
    AnalystService,
    GamaSharepointService,
    PssClaimPublicService,
    CryptoJsService,
    PdfKitService,
    FindVehicleByPlateService,
    CacheService,
  ],
  controllers: [
    DocumentManageController,
    ClaimDashboardController,
    ClaimBlogController,
    ClaimManagementController,
    TotalLossController,
    ClaimStatusController,
    ClaimMailerController,
    ClaimAnalystController,
  ],
  exports: [
    TypeOrmModule,
    ClaimDashboardService,
    ClaimBlogService,
    ClaimStatusService,
    GeneralManagementService,
    TotalLossService,
    ClaimFindService,
  ],
})
export class ClaimAnalysisModule {}
