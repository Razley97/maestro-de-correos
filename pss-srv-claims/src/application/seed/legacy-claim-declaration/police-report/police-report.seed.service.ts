import { Injectable } from '@nestjs/common';
import { PoliceReportService } from 'src/application/legacy-claim-declaration/police-report/police-report.service';
import { JudicialCourtService } from '../../../legacy-claim-declaration/judicial-court/judicial-court.service';
import { PoliceReportData } from './police-report.data';

@Injectable()
export class PoliceReportSeedService {
  constructor(
    private readonly policeReportService: PoliceReportService,
    private readonly judicialCourtService: JudicialCourtService,
  ) {}

  async insert() {
    const insertPromises = [];
    const { judicialCourt } = await this.judicialCourtService.findAll();

    PoliceReportData.forEach((report, index) =>
      insertPromises.push(
        this.policeReportService.create({
          ...report,
          judicialCourt: judicialCourt[index] || judicialCourt[0],
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.policeReportService.deleteAll();
  }
}
