import { Injectable } from '@nestjs/common';
import { ClaimDashboardService } from 'src/application/claim-analysis/dashboard/claim-dashboard.service';
import { ClaimStatusService } from 'src/application/claim-analysis/manage/services/claim-status.service';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';

@Injectable()
export class ClaimStatusSeedService {
  constructor(
    private readonly claimStatusService: ClaimStatusService,
    private readonly claimDashboardService: ClaimDashboardService,
  ) {}

  async insert() {
    const { claims } = await this.claimDashboardService.findAll({});
    const insertPromises = [];
    claims.forEach(({ createdAt, claimDate, ...claim }) =>
      insertPromises.push(
        this.claimStatusService.create({
          name: ClaimStatusEnum.ACCEPTED,
          claim: { createdAt: new Date(), claimDate: new Date(), ...claim },
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.claimStatusService.deleteAll();
  }
}
