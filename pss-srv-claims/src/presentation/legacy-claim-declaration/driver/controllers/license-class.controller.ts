import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
} from '@nestjs/common';
import { CreateLicenseClassDto } from 'src/application/legacy-claim-declaration/license-class/dto/create.license-class.dto';
import { LicenseClassService } from 'src/application/legacy-claim-declaration/license-class/license-class.service';

@Controller('drivers')
export class LicenseClassController {
  constructor(private readonly licenseClassService: LicenseClassService) {}

  @Get('license-classes/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.licenseClassService.findOne(id);
  }

  @Get('license-classes')
  findAll() {
    return this.licenseClassService.findAll();
  }

  @Post('license-classes')
  create(@Body() createLicenseClassDto: CreateLicenseClassDto) {
    return this.licenseClassService.create(createLicenseClassDto);
  }
}
