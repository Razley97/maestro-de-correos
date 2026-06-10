import { Controller, Get, Param } from '@nestjs/common';
import { TotalLossService } from 'src/application/v1/claim-analysis/total-loss/total-loss.service';

@Controller('v1')
export class TotalLossController {
  constructor(private readonly totalLossService: TotalLossService) {}

  @Get('total-loss/types')
  getTypes() {
    return this.totalLossService.getTypes();
  }

  @Get('total-loss/descriptions/:type')
  getDescriptions(@Param('type') type: string) {
    return this.totalLossService.getDescriptions(type);
  }

  @Get('total-loss/coverage/:description')
  getCoverage(@Param('description') description: string) {
    return this.totalLossService.getCoverage(description);
  }

  @Get('total-loss/locations')
  getLocations() {
    return this.totalLossService.getLocations();
  }

  @Get('total-loss/gps-statusses')
  getGpsStatusses() {
    return this.totalLossService.getGpsStatusses();
  }
}
