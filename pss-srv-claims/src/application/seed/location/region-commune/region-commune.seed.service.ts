import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { CommuneService } from 'src/application/legacy-claim-declaration/commune/commune.service';
import { RegionService } from 'src/application/legacy-claim-declaration/region/region.service';

@Injectable()
export class RegionCommuneSeedService {
  private readonly locationsPath =
    'src/application/seed/location/region-commune/locations.data.json';
  constructor(
    private readonly regionService: RegionService,
    private readonly communeService: CommuneService,
  ) {}

  async insert() {
    const { data } = JSON.parse(fs.readFileSync(this.locationsPath, 'utf8'));
    const insertPromises = [];
    for (const { region, communes } of data) {
      const createdRegion = await this.regionService.create({
        regionName: region,
      });
      communes.forEach((communeName) => {
        insertPromises.push(
          this.communeService.create({ communeName }, createdRegion),
        );
      });
    }
    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.communeService.deleteAll();
    await this.regionService.deleteAll();
  }
}
