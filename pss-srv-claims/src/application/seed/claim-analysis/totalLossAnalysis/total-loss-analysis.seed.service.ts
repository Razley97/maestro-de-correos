import { Injectable } from '@nestjs/common';
import { TotalLossService } from 'src/application/claim-analysis/manage/services/total-loss.service';

@Injectable()
export class TotalLossSeedService {
  constructor(private readonly totalLossService: TotalLossService) {}

  async deleteTables() {
    await this.totalLossService.deleteAll();
  }
}
