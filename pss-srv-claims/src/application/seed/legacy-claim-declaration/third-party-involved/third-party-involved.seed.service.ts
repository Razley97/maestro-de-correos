import { Injectable } from '@nestjs/common';
import { ThirdPartyInvolvedManagementService } from 'src/application/legacy-claim-declaration/third-party-involved/third-party-involved-management.service';
import { ThirdPartyInvolvedInformationService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-involved-information.service';
import { ThirdPartyPersonOrPropertyService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-person-or-property.service';
import { ThirdPartyVehicleService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-vehicle.service';
import { thirdPartiesInvolvedData } from './third-party-involved.data';
@Injectable()
export class ThirdPartyInvolvedSeedService {
  constructor(
    private readonly thirdPartyInvolvedManagementService: ThirdPartyInvolvedManagementService,
    private readonly thirdPartyInvolvedInformationService: ThirdPartyInvolvedInformationService,
    private readonly thirdPartyVehicleService: ThirdPartyVehicleService,
    private readonly thirdPartyPersonOrPropertyService: ThirdPartyPersonOrPropertyService,
  ) {}

  async insert() {
    const insertPromises = [];
    thirdPartiesInvolvedData.forEach(async (thirdParty) =>
      insertPromises.push(
        await this.thirdPartyInvolvedManagementService.create(thirdParty),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.thirdPartyInvolvedInformationService.deleteAll();
    await this.thirdPartyVehicleService.deleteAll();
    await this.thirdPartyPersonOrPropertyService.deleteAll();
    await this.thirdPartyInvolvedManagementService.deleteAll();
  }
}
