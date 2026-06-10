import { Controller, Get } from '@nestjs/common';
import { PoliceReportService } from 'src/application/legacy-claim-declaration/police-report/police-report.service';

@Controller('police-reports')
export class PoliceReportController {
  constructor(private readonly policeReportService: PoliceReportService) {}

  @Get()
  findAll() {
    return this.policeReportService.findAll();
  }
}
