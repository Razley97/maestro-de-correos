import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ClaimDashboardService } from 'src/application/v1/claim-analysis/dashboard/claim-dashboard.service';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1')
export class ClaimDashboardController {
  constructor(private readonly claimDashboardService: ClaimDashboardService) {}

  @Get('claims')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  findAll(@Query() query, @GetUser() { role, userId }: UserDecorator) {
    return this.claimDashboardService.findAll({ ...query, role, userId });
  }

  @Get('claims/exports')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  exports(@Query() query, @GetUser() { role, userId }: UserDecorator) {
    return this.claimDashboardService.exports({ ...query, role, userId });
  }

  @Get('claims/report')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getReport(@GetUser() user: UserDecorator, @Query() query) {
    return this.claimDashboardService.report(user, query);
  }

  @Get('claims/supervisors')
  findSupervisors() {
    return this.claimDashboardService.findSupervisorList();
  }
}
