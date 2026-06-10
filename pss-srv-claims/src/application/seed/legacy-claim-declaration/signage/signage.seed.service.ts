import { Injectable } from '@nestjs/common';
import { SignageService } from 'src/application/legacy-claim-declaration/signage/signage.service';
import { signageSeedData } from './signage.data';

@Injectable()
export class SignageSeedService {
  constructor(private readonly signageService: SignageService) {}

  async insert() {
    const signages = signageSeedData;
    const insertPromises = [];
    signages.forEach((signage) =>
      insertPromises.push(this.signageService.create(signage)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.signageService.deleteAll();
  }
}
