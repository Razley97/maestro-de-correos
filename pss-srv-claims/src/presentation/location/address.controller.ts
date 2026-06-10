import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { CommuneService } from 'src/application/legacy-claim-declaration/commune/commune.service';
import { RegionService } from 'src/application/legacy-claim-declaration/region/region.service';

@Controller('locations')
export class AddressController {
  constructor(
    private readonly regionService: RegionService,
    private readonly communeService: CommuneService,
  ) {}

  @Get('regions')
  findAllRegion() {
    return this.regionService.findAll();
  }

  @Get('regions/:id')
  findRegionById(@Param('id', ParseUUIDPipe) id: string) {
    return this.regionService.findById(id);
  }

  @Get('communes')
  findAllCommunes() {
    return this.communeService.findAll();
  }

  @Get('communes/:id')
  findCommunesByRegion(@Param('id', ParseUUIDPipe) id: string) {
    return this.communeService.findAllByRegionID(id);
  }
}
