import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AddressService } from 'src/application/location/address.service';
import { UserService } from 'src/application/user/user.service';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { ClaimTypeEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-type-enum';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { startTransactionWithQueryRunner } from 'src/infraestructure/typeorm/helpers/query-runner.helper';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { ThirdPartyInvolvedService } from '../../../domain/legacy-claim-declaration/third-party-involved/services/third-party-involved.service';
import { ClaimStatusService } from '../../claim-analysis/manage/services/claim-status.service';
import { ClaimCauseService } from '../claim-cause/claim-cause.service';
import { DeclarantService } from '../declarant/declarant.service';
import { DocumentService } from '../document/document.service';
import { DriverService } from '../driver/driver.service';
import { ClaimDeclarationMailerService } from '../mailer/claim-declaration-mailer.service';
import { PoliceReportService } from '../police-report/police-report.service';
import { SignageService } from '../signage/signage.service';
import { VehicleService } from '../vehicle/vehicle.service';
import { CreateClaimDto } from './dto/create.claim.dto';
import { GetClaimDto } from './dto/get.claim.dto';

@Injectable()
export class ClaimService extends BaseService<Claim> {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    private readonly dataSource: DataSource,
    private readonly addressService: AddressService,
    private readonly declarantService: DeclarantService,
    private readonly policeReportService: PoliceReportService,
    private readonly claimCauseService: ClaimCauseService,
    private readonly signageService: SignageService,
    private readonly logger: LoggerService,
    private readonly claimStatusService: ClaimStatusService,
    private readonly thirdPartyInvolvedService: ThirdPartyInvolvedService,
    private readonly driverService: DriverService,
    private readonly vehicleService: VehicleService,
    private readonly documentService: DocumentService,
    private readonly claimDeclarationMailerService: ClaimDeclarationMailerService,
    private readonly userService: UserService,
  ) {
    super(claimRepository);
  }

  async findOne({ shortId }: GetClaimDto) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { shortId, documents: { state: true } },
        relations: ['documents.documentType'],
        select: ['id', 'documents'],
      });

      if (!foundClaim)
        throw new NotFoundException(`The short id ${shortId} not found`);

      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  findTypes() {
    const enumValues: string[] = Object.values(ClaimTypeEnum);
    return enumValues;
  }

  async createWithTransaction({
    claimCauseId,
    signages,
    address,
    declarant,
    policeReport = null,
    thirdPartyInvolved,
    driver,
    vehicle,
    contractSupervisorEmail,
    ...rest
  }: CreateClaimDto) {
    const queryRunner = await startTransactionWithQueryRunner(
      this.dataSource.createQueryRunner(),
    );

    try {
      const user = await this.userService.getNextUser();
      const createdClaim = await queryRunner.manager.transaction(
        async (entityManager) => {
          return await entityManager.save(Claim, {
            claimCause: claimCauseId
              ? await this.claimCauseService.findOne(claimCauseId)
              : null,
            signages: signages
              ? await this.signageService.findByIdList(signages)
              : [],
            address: await this.addressService.createWithTransaction(
              address,
              queryRunner,
            ),
            declarant: await this.declarantService.createWithTransaction(
              declarant,
              queryRunner,
            ),
            driver: await this.driverService.create(driver),
            policeReport: await this.policeReportService.createWithTransaction(
              policeReport,
              queryRunner,
            ),
            thirdPartyInvolved:
              await this.thirdPartyInvolvedService.createWithTransaction(
                thirdPartyInvolved,
                queryRunner,
              ),
            vehicle: await this.vehicleService.createWithTransaction(
              vehicle,
              queryRunner,
            ),
            serviceOrder: {
              contractSupervisorEmail,
            },
            user,
            ...rest,
          });
        },
      );

      const { shortId } = await this.assignShortIDToClaim(
        createdClaim,
        queryRunner,
      );

      await this.claimStatusService.createWithTransaction(
        {
          name: ClaimStatusEnum.JOINED,
          claim: createdClaim,
        },
        queryRunner,
      );

      await this.documentService.createDocumentsForClaim(
        createdClaim,
        queryRunner,
      );

      await queryRunner.commitTransaction();

      await this.claimDeclarationMailerService.sendClaimDeclarationMail(
        createdClaim.id,
      );
      return { id: shortId };
    } catch (error) {
      if (queryRunner) {
        await queryRunner.rollbackTransaction();
      }
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    } finally {
      if (queryRunner) {
        await queryRunner.release();
      }
    }
  }

  private async assignShortIDToClaim({ id }: Claim, queryRunner: QueryRunner) {
    try {
      const shortId = `${id.substring(0, 4)}${id.slice(-4)}`.toUpperCase();
      return await queryRunner.manager.transaction(async (entityManager) => {
        await entityManager.update(Claim, { id }, { shortId });
        return { shortId };
      });
    } catch (error) {
      throw error;
    }
  }
}
