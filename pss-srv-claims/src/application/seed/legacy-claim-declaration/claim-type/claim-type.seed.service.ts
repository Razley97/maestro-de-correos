import { Injectable } from '@nestjs/common';
import { ClaimTypeService } from 'src/application/legacy-claim-declaration/claim-type/dto/claim-type.service';
import { claimTypesSeedData } from './claim-type.data';

@Injectable()
export class ClaimTypesSeedService {
  constructor(private readonly claimTypeService: ClaimTypeService) {}

  async insert() {
    const claimTypes = claimTypesSeedData;
    const insertPromises = [];
    claimTypes.forEach((type) =>
      insertPromises.push(this.claimTypeService.create(type)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.claimTypeService.deleteAll();
  }
}
