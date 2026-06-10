import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimService } from 'src/application/legacy-claim-declaration/claim/claim.service';
import { ClaimCause } from 'src/domain/legacy-claim-declaration/claim/entities/claim-cause.entity';
import { ClaimStatus } from 'src/domain/legacy-claim-declaration/claim/entities/claim-status.entity';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { Declarant } from 'src/domain/legacy-claim-declaration/declarant.entity';
import { Driver } from 'src/domain/legacy-claim-declaration/driver.entity';
import { Address } from 'src/domain/legacy-claim-declaration/location/address.entity';
import { PoliceReport } from 'src/domain/legacy-claim-declaration/police-report.entity';
import { Signage } from 'src/domain/legacy-claim-declaration/signage.entity';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { Vehicle } from 'src/domain/legacy-claim-declaration/vehicle.entity';
import { Repository } from 'typeorm';
import { SeedClaim, initialData } from './claim.data';

@Injectable()
export class ClaimSeedService {
  private count = 0;
  constructor(
    private readonly claimService: ClaimService,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    @InjectRepository(Declarant)
    private readonly declarantRepository: Repository<Declarant>,
    @InjectRepository(PoliceReport)
    private readonly policeReportRepository: Repository<PoliceReport>,
    @InjectRepository(Signage)
    private readonly signageRepository: Repository<Signage>,
    @InjectRepository(ClaimCause)
    private readonly claimCauseRepository: Repository<ClaimCause>,
    @InjectRepository(ClaimStatus)
    private readonly claimStatusRepository: Repository<ClaimStatus>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectRepository(ThirdPartyInvolved)
    private readonly thirdPartyInvolvedRepository: Repository<ThirdPartyInvolved>,
  ) {}

  async insert() {
    const claims = initialData.claims;
    const insertPromises = [];

    claims.forEach(async (claim) =>
      insertPromises.push(await this.createSeedClaim(claim)),
    );

    await Promise.all(insertPromises);
  }

  async createSeedClaim({
    address,
    declarant,
    policeReport,
    claimDate,
    claimTime,
  }: SeedClaim) {
    // const signages = (await this.signageRepository.find()).slice(0, 3);
    // const claimStatus = (await this.claimStatusRepository.find())[0];
    // const claimCause = (await this.claimCauseRepository.find())[0];
    // const createdAddress = await this.addressRepository.save(address);
    // const createdDeclarant = await this.declarantRepository.save(declarant);
    // const createdPoliceReport = await this.policeReportRepository.save(
    //   policeReport,
    // );
    // const vehicles = await this.vehicleRepository.find();
    // const drivers = await this.driverRepository.find();
    // const thirdPartyInvolved = await this.thirdPartyInvolvedRepository.find();
    // return this.claimRepository.save({
    //   claimDate,
    //   claimTime,
    //   vehicleDamageComponents: 'vehicle damage components description',
    //   additionalNotes: 'This is additional note',
    //   description: 'This is a 500 characters description',
    //   signages,
    //   claimCause,
    //   claimStatus,
    //   address: createdAddress,
    //   declarant: createdDeclarant,
    //   policeReport: createdPoliceReport,
    //   vehicle: vehicles[0],
    //   driver: drivers[0],
    //   thirdPartyInvolved: thirdPartyInvolved[this.count++] || null,
    // });
  }

  async deleteTables() {
    await this.claimService.deleteAll();
  }
}
