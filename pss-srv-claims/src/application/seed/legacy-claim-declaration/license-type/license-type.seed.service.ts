import { Injectable } from '@nestjs/common';
import { LicenseTypeService } from 'src/application/legacy-claim-declaration/license-type/license-type.service';
import { licenseTypeData } from './license-type.data';

@Injectable()
export class LicenseTypeSeedService {
  constructor(private readonly licenseTypeService: LicenseTypeService) {}

  async insert() {
    const insertPromises = [];
    licenseTypeData.forEach((licenseType) =>
      insertPromises.push(this.licenseTypeService.create(licenseType)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.licenseTypeService.deleteAll();
  }
}
