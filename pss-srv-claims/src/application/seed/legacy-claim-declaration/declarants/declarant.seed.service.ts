import { Injectable } from '@nestjs/common';
import { DeclarantService } from 'src/application/legacy-claim-declaration/declarant/declarant.service';
import { initialData } from './declarant.data';

@Injectable()
export class DeclarantSeedService {
  constructor(private readonly declarantService: DeclarantService) {}

  async insert() {
    const declarants = initialData.declarants;
    const insertPromises = [];
    declarants.forEach((declarant) =>
      insertPromises.push(this.declarantService.create(declarant)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.declarantService.deleteAll();
  }
}
