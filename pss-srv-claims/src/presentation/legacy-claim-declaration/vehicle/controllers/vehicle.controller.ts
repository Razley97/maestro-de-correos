import { Controller, Get, Param } from '@nestjs/common';
import { VehicleApiService } from 'src/application/legacy-claim-declaration/vehicle/vehicle-api.service';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleApiService: VehicleApiService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.vehicleApiService.findByDeviceId(id);
  }
}
