import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ClaimAnalystService } from 'src/application/v1/claim-analysis/analyst/claim-analyst.service';
import { BlogService } from 'src/application/v1/claim-analysis/blog/blog.service';
import { ClaimDashboardService } from 'src/application/v1/claim-analysis/dashboard/claim-dashboard.service';
import { DocumentService } from 'src/application/v1/claim-analysis/document/document.service';
import { ClaimAnalysisMailerService } from 'src/application/v1/claim-analysis/mailer/claim-analysis.mailer';
import { ClaimManageService } from 'src/application/v1/claim-analysis/manage/claim-manage.service';
import { ClaimStatusService } from 'src/application/v1/claim-analysis/manage/claim-status.service';
import { ServiceOrderService } from 'src/application/v1/claim-analysis/service-order/service-order.service';
import { TotalLossService } from 'src/application/v1/claim-analysis/total-loss/total-loss.service';
import { BlogController } from './controllers/blog.controller';
import { ClaimAnalystController } from './controllers/claim-analyst.controller';
import { ClaimDashboardController } from './controllers/claim-dashboard.controller';
import { ClaimAnalysisMailerController } from './controllers/claim-mailer.controller';
import { ClaimManageController } from './controllers/claim-manage.controller';
import { ClaimStatusController } from './controllers/claim-status.controller';
import { DocumentController } from './controllers/document.controller';
import { ServiceOrderController } from './controllers/service-order.controller';
import { TotalLossController } from './controllers/total-loss.controller';

@Module({
  imports: [HttpModule],
  controllers: [
    ClaimDashboardController,
    BlogController,
    ClaimManageController,
    ServiceOrderController,
    TotalLossController,
    ClaimStatusController,
    DocumentController,
    ClaimAnalysisMailerController,
    ClaimAnalystController,
  ],
  providers: [
    ClaimDashboardService,
    BlogService,
    ClaimManageService,
    ServiceOrderService,
    TotalLossService,
    ClaimStatusService,
    DocumentService,
    ClaimAnalysisMailerService,
    ClaimAnalystService,
  ],
})
export class ClaimAnalysisModule {}
