import { Injectable } from '@nestjs/common';
import { JudicialCourtService } from 'src/application/legacy-claim-declaration/judicial-court/judicial-court.service';
import { judicialCourt } from './judicial-court.data';

@Injectable()
export class JudicialCourtSeedService {
  constructor(private readonly judicialCourtService: JudicialCourtService) {}

  async insert() {
    const judicialCourts = judicialCourt;
    const insertPromises = [];
    judicialCourts.forEach((judicialCourt) =>
      insertPromises.push(this.judicialCourtService.create(judicialCourt)),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.judicialCourtService.deleteAll();
  }
}
