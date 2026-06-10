import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { Repository } from 'typeorm';
import { GeneralManagement } from '../../../../domain/claim-analysis/entities/generalManagement.entity';
import { ClaimCategoryEnum } from '../enums/claim-category.enum';

@Injectable()
export class GeneralManagementService extends BaseService<GeneralManagement> {
  constructor(
    @InjectRepository(GeneralManagement)
    private readonly generalManagementRepository: Repository<GeneralManagement>,
  ) {
    super(generalManagementRepository);
  }

  async putDatePreventive1Date(id: string) {
    await this.generalManagementRepository.update(id, {
      mailSendingDate1: new Date().toISOString(),
    });
  }

  async putDatePreventive2Date(id: string) {
    await this.generalManagementRepository.update(id, {
      mailSendingDate2: new Date().toISOString(),
    });
  }

  async putDatePreventive3Date(id: string) {
    await this.generalManagementRepository.update(id, {
      mailSendingDate3: new Date().toISOString(),
    });
  }

  async putDateMonitoring1Date(id: string) {
    await this.generalManagementRepository.update(id, {
      monitoringClientMailDate1: new Date().toLocaleDateString(),
    });
  }

  getClaimCategories() {
    const enumValues: string[] = Object.values(ClaimCategoryEnum);
    return enumValues;
  }
}
