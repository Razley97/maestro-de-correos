import { Injectable } from '@nestjs/common';
import { GeneralManagementService } from 'src/application/claim-analysis/manage/services/general-management.service';

@Injectable()
export class GeneralManagementSeedService {
  constructor(
    private readonly generalManagementService: GeneralManagementService,
  ) {}

  async deleteTables() {
    await this.generalManagementService.deleteAll();
  }
}
