import {
  HttpException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import moment from 'moment';
import { CacheService } from 'src/application/cache/cache.service';
import { AddressService } from 'src/application/location/address.service';
import { UserService } from 'src/application/user/user.service';
import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/claim-declaration/claim/enums/claim-status.enum';
import { ClaimTypeEnum } from 'src/domain/claim-declaration/claim/enums/claim-type-enum';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { startTransactionWithQueryRunner } from 'src/infraestructure/typeorm/helpers/query-runner.helper';
import { DataSource, Repository } from 'typeorm';
import { ClaimCauseService } from '../claim-cause/claim-cause.service';
import { ClaimStatusService } from '../claim-status/claim-status.service';
import { DeclarantService } from '../declarant/declarant.service';
import { DocumentService } from '../document/document.service';
import { DriverService } from '../driver/driver.service';
import { ClaimDeclarationMailerService } from '../mailer/claim-declaration-mailer.service';
import { PoliceReportService } from '../police-report/police-report.service';
import { SignageService } from '../signage/signage.service';
import { TheftService } from '../theft/theft.service';
import { ThirdPartyInvolvedManagementService } from '../third-party-involved/third-party-involved-management.service';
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
    private readonly thirdPartyInvolvedService: ThirdPartyInvolvedManagementService,
    private readonly driverService: DriverService,
    private readonly vehicleService: VehicleService,
    private readonly documentService: DocumentService,
    private readonly claimDeclarationMailerService: ClaimDeclarationMailerService,
    private readonly userService: UserService,
    private readonly theftService: TheftService,
    private readonly _365ApiService: _365ApiService,
    private readonly cacheService: CacheService,
  ) {
    super(claimRepository);
  }

  async findDocumentsByShortId({ shortId }: GetClaimDto) {
    try {
      const currentDate = DateTime.now().setZone('America/Santiago');
      const daysAgo = currentDate.minus({ days: 2 });

      const foundClaim = await this.claimRepository.findOne({
        where: {
          shortId,
          claimStatus: { name: ClaimStatusEnum.JOINED },
          documents: { state: true },
        },
        relations: [
          'documents.documentType',
          'vehicle',
          'address',
          'driver',
          'declarant',
          'thirdPartyInvolved',
          'claimStatus',
        ],
        select: [
          'id',
          'description',
          'shortId',
          'vehicle',
          'address',
          'claimDate',
          'claimTime',
          'driver',
          'declarant',
          'thirdPartyInvolved',
          'documents',
          'createdAt',
        ],
      });

      if (!foundClaim) {
        throw new NotFoundException(`The short id ${shortId} not found`);
      }

      const foundClaimCreatedAt = DateTime.fromJSDate(foundClaim.createdAt);

      if (daysAgo >= foundClaimCreatedAt) {
        throw new UnauthorizedException(
          'The delivery time of expired documents',
        );
      }

      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      if (error instanceof HttpException) throw error;
      throw error; // ensure non-HttpException errors are also thrown
    }
  }

  async findOne(id: string) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { id },
        relations: [
          'claimCause',
          'declarant',
          'driver.licenseClass',
          'driver.licenseType',
          'vehicle',
          'signages',
          'policeReport.judicialCourt',
          'address.commune.region',
          'claimStatus',
          'thirdPartyInvolved',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          'documents.documentType',
        ],
      });
      if (!foundClaim)
        throw new NotFoundException('The Claim id doesnt exists');
      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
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
    shortId,
    claimDate,
    documents,
    ...rest
  }: CreateClaimDto) {
    const cacheKey = `data:${vehicle.deviceId}`;
    const queryRunner = await startTransactionWithQueryRunner(
      this.dataSource.createQueryRunner(),
    );

    try {
      const { Email_Supervisor, Nombre_Supervisor, Numero_Motor, Numero_VIN } =
        await this._365ApiService.getPrivateDataByDeviceId(vehicle.deviceId);

      vehicle.chasisNumber = Numero_VIN;
      vehicle.engineNumber = Numero_Motor;

      const causeObject = await this.claimCauseService.findOne(claimCauseId);

      if (
        causeObject.name?.toLocaleLowerCase() ===
          'robo habido (vehículo encontrado)' ||
        causeObject.name?.toLocaleLowerCase() ===
          'robo no habido (vehículo no encontrado)'
      ) {
        await this.theftService.verify({
          patent: vehicle.deviceId,
        });
      }
      const user = await this.userService.getNextUser();
      const createdClaim = await queryRunner.manager.transaction(
        async (entityManager) => {
          return await entityManager.save(Claim, {
            shortId,
            claimDate: moment(new Date(claimDate)).utcOffset('+01:00'),
            claimCause: claimCauseId ? causeObject : null,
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
            thirdPartyInvolved: await this.thirdPartyInvolvedService.create(
              thirdPartyInvolved,
              queryRunner,
            ),
            vehicle: await this.vehicleService.createWithTransaction(
              vehicle,
              queryRunner,
            ),
            serviceOrder: {
              contractSupervisorEmail: Email_Supervisor,
              contractSupervisor: Nombre_Supervisor,
            },
            totalLossAnalysis: {
              reportedTheft: false,
              hasGps: false,
              lossManage: false,
              hasKeys: false,
              foundVehicle: false,
              foundVehicleReport: false,
            },
            generalManagement: {
              mailSendingDate1: null,
            },
            user,
            ...rest,
          });
        },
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
        documents,
        queryRunner,
      );

      await queryRunner.commitTransaction();
      this.claimDeclarationMailerService
        .sendClaimDeclarationMail(createdClaim.id)
        .then(() =>
          this.logger.customInfo(
            `${this.getNamespace()}.createWithTransaction`,
            {
              message: `Correo de la declaración enviado para siniestro ${shortId}`,
            },
          ),
        )
        .catch((error) =>
          this.logger.customError(
            `${this.getNamespace()}.createWithTransaction`,
            {
              message: `Error al enviar correo de la declaración para siniestro ${shortId}`,
              error,
            },
          ),
        );

      await this.cacheService.del(cacheKey);
      return { id: shortId };
    } catch (error) {
      if (queryRunner) {
        await queryRunner.rollbackTransaction();
      }
      console.log(error);
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    } finally {
      if (queryRunner) {
        await queryRunner.release();
      }
    }
  }

  async generateShortId() {
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let shortId = '';

    for (let i = 0; i < 8; i++) {
      const index = Math.floor(Math.random() * characters.length);
      shortId += characters.charAt(index);
    }

    const foundClaim = await this.claimRepository.findOne({
      where: { shortId },
    });

    while (foundClaim?.shortId.includes(shortId)) {
      this.generateShortId();
    }

    return { shortId: shortId.toLocaleUpperCase() };
  }
}
