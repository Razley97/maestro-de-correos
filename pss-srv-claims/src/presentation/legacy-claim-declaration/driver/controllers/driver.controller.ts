import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DriverService } from 'src/application/legacy-claim-declaration/driver/driver.service';
import { CreateDriverDto } from 'src/application/legacy-claim-declaration/driver/dto/create.driver.dto';
import { FindOneDriverDto } from 'src/application/legacy-claim-declaration/driver/dto/find-one.driver.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Get(':id')
  findOne(@Param() findOneDriverDto: FindOneDriverDto) {
    return this.driverService.findOne(findOneDriverDto);
  }

  @Post()
  create(@Body() createDriverDto: CreateDriverDto) {
    return this.driverService.create(createDriverDto);
  }
}
