import { Controller, Get, Query } from '@nestjs/common';
import { ClaimDashboardService } from 'src/application/claim-analysis/dashboard/claim-dashboard.service';
import { ClaimPaginationDto } from 'src/application/claim-analysis/dashboard/dto/claim.pagination.dto';
import { GetClaimsReportDto } from 'src/application/claim-analysis/dashboard/dto/get.claims-report.dto';

@Controller('claims-analysis')
export class ClaimDashboardController {
  constructor(private readonly claimDashboardService: ClaimDashboardService) {}

  @Get()
  findAll(@Query() claimPaginationDto: ClaimPaginationDto) {
    return this.claimDashboardService.findAll(claimPaginationDto);
  }

  @Get('supervisors')
  findSupervisorList() {
    return this.claimDashboardService.findSupervisorList();
  }

  @Get('exports/xlsx')
  exportClaimsToExcel(@Query() claimPaginationDto: ClaimPaginationDto) {
    return this.claimDashboardService.exportToExcel(claimPaginationDto);
  }

  @Get('report')
  getClaimsStatusReport(@Query() getClaimsReportDto: GetClaimsReportDto) {
    return this.claimDashboardService.getClaimsStatusReport(getClaimsReportDto);
  }
}
