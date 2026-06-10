import { Injectable } from '@nestjs/common';
import { ClaimCauseService } from 'src/application/legacy-claim-declaration/claim-cause/claim-cause.service';
import { ClaimTypeService } from 'src/application/legacy-claim-declaration/claim-type/dto/claim-type.service';
import { claimCausesSeedData } from './claim-cause.data';

@Injectable()
export class ClaimCausesSeedService {
  constructor(
    private readonly claimCauseService: ClaimCauseService,
    private readonly claimTypeService: ClaimTypeService,
  ) {}

  async insert() {
    const { carJackingCauses, damageCauses, thirdPartyDamageCauses } =
      claimCausesSeedData;

    const damage = await this.claimTypeService.findByCode('DA');
    const carjacking = await this.claimTypeService.findByCode('RB');
    const thirdPartyDamage = await this.claimTypeService.findByCode('SDATR');

    const insertPromises = [];
    carJackingCauses.forEach((claimCause) =>
      insertPromises.push(
        this.claimCauseService.create({ ...claimCause, claimType: carjacking }),
      ),
    );

    damageCauses.forEach((claimCause) =>
      insertPromises.push(
        this.claimCauseService.create({ ...claimCause, claimType: damage }),
      ),
    );

    thirdPartyDamageCauses.forEach((claimCause) =>
      insertPromises.push(
        this.claimCauseService.create({
          ...claimCause,
          claimType: thirdPartyDamage,
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.claimCauseService.deleteAll();
  }
}
