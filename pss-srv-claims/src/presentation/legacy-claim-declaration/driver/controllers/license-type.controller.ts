import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
} from '@nestjs/common';
import { CreateLicenseTypeDto } from 'src/application/legacy-claim-declaration/license-type/dto/create.license-type.dto';
import { LicenseTypeService } from 'src/application/legacy-claim-declaration/license-type/license-type.service';

@Controller('drivers')
export class LicenseTypeController {
  constructor(private readonly licenseTypeService: LicenseTypeService) {}

  @Get('license-types/:id')
  licenseTypeFindOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.licenseTypeService.findOne(id);
  }

  @Get('license-types')
  licenseTypeFindAll() {
    return this.licenseTypeService.findAll();
  }

  @Post('license-types')
  licenseTypeCreate(@Body() createLicenseTypeDto: CreateLicenseTypeDto) {
    return this.licenseTypeService.create(createLicenseTypeDto);
  }
}
