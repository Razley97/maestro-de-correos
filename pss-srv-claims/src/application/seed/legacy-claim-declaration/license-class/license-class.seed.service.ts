import { Injectable } from '@nestjs/common';
import { LicenseClassService } from 'src/application/legacy-claim-declaration/license-class/license-class.service';
import { licenseClassData } from './license-class.data';

@Injectable()
export class LicenseClassSeedService {
  constructor(private readonly licenseClassService: LicenseClassService) {}

  async insert() {
    const insertPromises = [];
    licenseClassData.forEach((licenseClass) =>
      insertPromises.push(this.licenseClassService.create(licenseClass)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.licenseClassService.deleteAll();
  }
}
