import { Injectable } from '@nestjs/common';
import { DriverService } from 'src/application/legacy-claim-declaration/driver/driver.service';
import { LicenseClassService } from 'src/application/legacy-claim-declaration/license-class/license-class.service';
import { LicenseTypeService } from 'src/application/legacy-claim-declaration/license-type/license-type.service';
import { initialData } from './driver.data';

@Injectable()
export class DriverSeedService {
  constructor(
    private readonly driverService: DriverService,
    private readonly licenseClassService: LicenseClassService,
    private readonly licenseTypeService: LicenseTypeService,
  ) {}

  async insert() {
    const insertPromises = [];
    const drivers = initialData.drivers;
    const { licenseClasses } = await this.licenseClassService.findAll();
    const { licenseTypes } = await this.licenseTypeService.findAll();

    drivers.forEach((driver, index) =>
      insertPromises.push(
        this.driverService.create({
          ...driver,
          licenseClassId: licenseClasses[index].id || licenseClasses[0].id,
          licenseTypeId: licenseTypes[index].id || licenseTypes[0].id,
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.driverService.deleteAll();
  }
}
