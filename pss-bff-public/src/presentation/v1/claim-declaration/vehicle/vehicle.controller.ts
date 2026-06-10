import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { VehicleService } from 'src/application/v1/claim-declaration/vehicle/vehicle.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class VehicleController {
  constructor(private readonly vehiclesService: VehicleService) {}

  @Get('vehicles/:id')
  @UseGuards(ApiKeyGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  findOne(@Param('id') id: string) {
    return this.vehiclesService.findOne(id);
  }
}
