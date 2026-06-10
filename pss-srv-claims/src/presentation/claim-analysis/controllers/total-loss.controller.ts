import { Controller, Get, Param } from '@nestjs/common';
import { TotalLossService } from 'src/application/claim-analysis/manage/services/total-loss.service';

@Controller('total-loss')
export class TotalLossController {
  constructor(private readonly totalLossService: TotalLossService) {}

  @Get('types')
  getTotalLossTypes() {
    return this.totalLossService.getTypes();
  }

  @Get('descriptions/:type')
  getDescriptions(@Param('type') totalLossType: string) {
    return this.totalLossService.getDescriptions(totalLossType);
  }

  @Get('coverage/:description')
  getCoverage(@Param('description') totalLossService: string) {
    return this.totalLossService.getCoverage(totalLossService);
  }

  @Get('locations')
  getLocations() {
    return this.totalLossService.getLocations();
  }

  @Get('gps-statusses')
  getGpsStatusses() {
    return this.totalLossService.getGpsStatusses();
  }
}
