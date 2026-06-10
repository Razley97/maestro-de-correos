import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { DriverService } from '../../../../application/v1/claim-declaration/driver/driver.service';

@Controller('v1')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Get('drivers/license-types')
  @UseGuards(ApiKeyGuard)
  findLicenseTypes() {
    return this.driverService.findAllLicenseTypes();
  }

  @Get('drivers/license-classes')
  @UseGuards(ApiKeyGuard)
  findLicenseClass() {
    return this.driverService.findAllLicenseClasses();
  }
}
