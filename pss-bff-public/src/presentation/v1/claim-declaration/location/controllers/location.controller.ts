import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { CommuneService } from 'src/application/v1/location/commune.service';
import { RegionService } from 'src/application/v1/location/region.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1/locations')
export class LocationController {
  constructor(
    private readonly regionService: RegionService,
    private readonly communeService: CommuneService,
  ) {}

  @Get('regions')
  @UseGuards(ApiKeyGuard)
  findAllRegions() {
    return this.regionService.findAll();
  }

  @Get('communes/:id')
  @UseGuards(ApiKeyGuard)
  findByRegionId(@Param('id', ParseUUIDPipe) id: string) {
    return this.communeService.findByRegionId(id);
  }
}
