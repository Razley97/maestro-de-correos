import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import configuration from 'src/infraestructure/config/configuration';
import { DataSource } from 'typeorm';
import { ClaimWarrantyEnum } from '../claim-analysis/dashboard/enums/claim-analysis.enum';
import { TotalLossDescriptionEnum } from '../claim-analysis/manage/enums/totalLossDescription.enum';
import { TotalLossLocationEnum } from '../claim-analysis/manage/enums/totalLossLocation.enum';
import { TotalLossType } from '../claim-analysis/manage/enums/totalLossType.enum';
import { BlogSeedService } from './claim-analysis/blog/blog.seed.service';
import { GeneralManagementSeedService } from './claim-analysis/generalManagement/general-management.seed.service';
import { ServiceOrderSeedService } from './claim-analysis/service-order/service-order.seed.service';
import { TotalLossSeedService } from './claim-analysis/totalLossAnalysis/total-loss-analysis.seed.service';
import { ClaimCausesSeedService } from './legacy-claim-declaration/claim-cause/claim-cause.seed.service';
import { ClaimStatusSeedService } from './legacy-claim-declaration/claim-status/claim-status.seed.service';
import { ClaimTypesSeedService } from './legacy-claim-declaration/claim-type/claim-type.seed.service';
import { ClaimSeedService } from './legacy-claim-declaration/claims/claim.seed.service';
import { DeclarantSeedService } from './legacy-claim-declaration/declarants/declarant.seed.service';
import { DocumentSeedService } from './legacy-claim-declaration/document/document.seed.service';
import { DriverSeedService } from './legacy-claim-declaration/driver/driver.seed.service';
import { JudicialCourtSeedService } from './legacy-claim-declaration/judicial-court/judicial-court.seed.service';
import { LicenseClassSeedService } from './legacy-claim-declaration/license-class/license-class.seed.service';
import { LicenseTypeSeedService } from './legacy-claim-declaration/license-type/license-type.seed.service';
import { PoliceReportSeedService } from './legacy-claim-declaration/police-report/police-report.seed.service';
import { SignageSeedService } from './legacy-claim-declaration/signage/signage.seed.service';
import { ThirdPartyInvolvedSeedService } from './legacy-claim-declaration/third-party-involved/third-party-involved.seed.service';
import { VehicleSeedService } from './legacy-claim-declaration/vehicle/vehicle.seed.service';
import { AddressSeedService } from './location/address/address.seed.service';
import { RegionCommuneSeedService } from './location/region-commune/region-commune.seed.service';

@Injectable()
export class SeedService {
  private readonly config = configuration();

  constructor(
    private readonly dataSource: DataSource,

    private readonly declarantSeedService: DeclarantSeedService,
    private readonly regionCommuneSeedService: RegionCommuneSeedService,
    private readonly licenseClassSeedService: LicenseClassSeedService,
    private readonly licenseTypeSeedService: LicenseTypeSeedService,
    private readonly addressSeedService: AddressSeedService,
    private readonly judicialCourtSeedService: JudicialCourtSeedService,
    private readonly policeReportSeedService: PoliceReportSeedService,
    private readonly claimSeedService: ClaimSeedService,
    private readonly claimCausesSeedService: ClaimCausesSeedService,
    private readonly signageSeedService: SignageSeedService,
    private readonly claimStatusSeedService: ClaimStatusSeedService,
    private readonly documentSeedService: DocumentSeedService,
    private readonly thirdPartyInvolvedSeedService: ThirdPartyInvolvedSeedService,
    private readonly driverSeedService: DriverSeedService,
    private readonly vehicleSeedService: VehicleSeedService,
    private readonly claimTypeSeedService: ClaimTypesSeedService,
    private readonly blogSeedService: BlogSeedService,
    private readonly serviceOrderSeedService: ServiceOrderSeedService,
    private readonly totalLossSeedService: TotalLossSeedService,
    private readonly generalManagementSeedService: GeneralManagementSeedService,
  ) {}

  async run() {
    try {
      if (!this.config.seedEnable) throw new UnauthorizedException();
      await this.deleteAllTables();

      // thirdPartyInvolved
      await this.thirdPartyInvolvedSeedService.insert();

      //vehicles
      await this.vehicleSeedService.insert();

      // declarants
      await this.declarantSeedService.insert();

      // regionCommune
      await this.regionCommuneSeedService.insert();

      // licenseClass
      await this.licenseClassSeedService.insert();

      // licenseType
      await this.licenseTypeSeedService.insert();

      //drivers
      await this.driverSeedService.insert();

      // address
      await this.addressSeedService.insert();

      // judicial Court
      await this.judicialCourtSeedService.insert();

      // policeReport
      await this.policeReportSeedService.insert();

      // signage
      await this.signageSeedService.insert();

      // claim types
      await this.claimTypeSeedService.insert();

      // claim causes
      await this.claimCausesSeedService.insert();

      // claims
      await this.claimSeedService.insert();

      // // claim status
      await this.claimStatusSeedService.insert();

      // // documents
      await this.documentSeedService.insert();

      // // blog
      // await this.blogSeedService.insert();

      return 'SEED EXECUTED';
    } catch (error) {
      console.log(error);
    }
  }

  private async deleteAllTables() {
    try {
      // signage
      await this.signageSeedService.deleteTables();

      // claim status
      await this.claimStatusSeedService.deleteTables();

      // documents
      await this.documentSeedService.deleteTables();

      // blogs
      await this.blogSeedService.deleteTables();

      // claims
      await this.claimSeedService.deleteTables();

      // drivers
      await this.driverSeedService.deleteTables();

      // licenseClass
      await this.licenseClassSeedService.deleteTables();

      // licenseType
      await this.licenseTypeSeedService.deleteTables();

      //vehicles
      await this.vehicleSeedService.deleteTables();

      // declarants
      await this.declarantSeedService.deleteTables();

      // address
      await this.addressSeedService.deleteTables();

      // regionCommune
      await this.regionCommuneSeedService.deleteTables();

      // claim causes
      await this.claimCausesSeedService.deleteTables();

      // claim types
      await this.claimTypeSeedService.deleteTables();

      // thirdPartyInvolved
      await this.thirdPartyInvolvedSeedService.deleteTables();

      // policeReport
      await this.policeReportSeedService.deleteTables();

      //judicial Court
      await this.judicialCourtSeedService.deleteTables();

      // general management
      await this.generalManagementSeedService.deleteTables();

      // service ordes
      await this.serviceOrderSeedService.deleteTables();

      // total loss
      await this.totalLossSeedService.deleteTables();
    } catch (error) {
      console.log(error);
    }
  }

  async loadHistoy(data: any[]) {
    let count = 0;
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of data) {
        const {
          deviceId,
          osId,
          isReceivedExceptionally,
          insuranceCompanyClaimId,
          shortId,
          claimStatus,
          customerName,
          customerIdentityNumber,
          observation1,
          observation2,
          observation3,
          damageDetails,
          racReservationNumber,
          hasGps,
          gpsCompany,
          reportedTheft,
          claimWarranty,
          lossType,
          lossDescription,
          lossLocation,
          fullName,
          claimDate,
          createdAt,
          mailSendingDate1,
          mailSendingDate2,
          hasAPoliceReport,
          hasACourtDate,
          propertyInvolved,
          isConsideredGuilty,
          thirdPartyInformationAvailable,
          regionName,
          foundVehicle,
          receptorKeysName,
          dateKeysReceived,
          foundVehicleReportSentBy,
          coverage,
          lossDeclaredDate,
          theftId,
          theftCreatedAt,
        } = item;

        const observations = [
          { username: 'system', observation: observation1 },
          { username: 'system', observation: observation2 },
          { username: 'system', observation: observation3 },
        ].filter((obs) => obs.observation.trim() !== '');

        const theft =
          theftId.trim() !== ''
            ? {
                createdAt:
                  this.convertToDateOrNull(theftCreatedAt) || new Date(),
                shortId: theftId,
              }
            : null;

        await queryRunner.manager.save(Claim, {
          shortId,
          claimStatus: {
            name: this.isValidEnumValue(claimStatus.trim(), ClaimStatusEnum)
              ? claimStatus.trim()
              : ClaimStatusEnum.JOINED,
          },
          claimDate: this.convertToDateOrNull(claimDate),
          hasAPoliceReport: hasAPoliceReport.toUpperCase().includes('SI')
            ? true
            : false,
          createdAt: this.convertToDateOrNull(createdAt) || new Date(),
          address: {
            commune: {
              region: {
                regionName,
              },
            },
          },
          declarant: {
            customerName,
            customerIdentityNumber,
          },
          generalManagement: {
            isReceivedExceptionally: isReceivedExceptionally
              .toUpperCase()
              .includes('SI')
              ? true
              : false,
            racReservationNumber,
            mailSendingDate1: this.convertToDateOrNull(mailSendingDate1),
            mailSendingDate2: this.convertToDateOrNull(mailSendingDate2),
          },
          policeReport: {
            hasACourtDate: hasACourtDate.toUpperCase().includes('SI')
              ? true
              : false,
          },
          driver: {
            fullName,
            isConsideredGuilty: isConsideredGuilty.toUpperCase().includes('SI')
              ? true
              : false,
          },
          vehicle: { deviceId },
          serviceOrder: {
            osId,
            damageDetails,
            insuranceCompanyClaimId,
            claimWarranty: this.isValidEnumValue(
              claimWarranty.trim(),
              ClaimWarrantyEnum,
            )
              ? claimWarranty.trim()
              : null,
          },
          totalLossAnalysis: {
            hasGps: hasGps.toUpperCase().includes('SI') ? true : false,
            gpsCompany,
            reportedTheft: reportedTheft.toUpperCase().includes('SI')
              ? true
              : false,
            lossType: this.isValidEnumValue(lossType.trim(), TotalLossType)
              ? lossType.trim()
              : null,
            lossDescription: this.isValidEnumValue(
              lossDescription.trim(),
              TotalLossDescriptionEnum,
            )
              ? lossDescription.trim()
              : null,
            lossLocation: this.isValidEnumValue(
              lossLocation.trim(),
              TotalLossLocationEnum,
            )
              ? lossLocation.trim()
              : null,
            foundVehicle: foundVehicle.toUpperCase().includes('SI')
              ? true
              : false,
            receptorKeysName,
            dateKeysReceived: this.convertToDateOrNull(dateKeysReceived),
            foundVehicleReportSentBy,
            coverage: !!coverage ? coverage : null,
            lossDeclaredDate: this.convertToDateOrNull(lossDeclaredDate),
          },
          thirdPartyInvolved: {
            propertyInvolved: propertyInvolved.toUpperCase().includes('SI')
              ? true
              : false,
            thirdPartyInformationAvailable: thirdPartyInformationAvailable
              .toUpperCase()
              .includes('SI')
              ? true
              : false,
          },
          blogs: observations,
          theft,
        });

        count++;
      }
      console.log(`${count} siniestros insertados`);

      await queryRunner.commitTransaction();

      return {
        status: 200,
        message: 'Carga masiva realizada con éxito',
      };
    } catch (error) {
      console.log(error);
      if (queryRunner) {
        await queryRunner.rollbackTransaction();
      }
      throw error;
    } finally {
      if (queryRunner) {
        await queryRunner.release();
      }
    }
  }

  private isValidDate(dateString) {
    // Verificar si la cadena está en formato correcto
    const regex = /^\d{2}-\d{2}-\d{4}$/;
    if (!regex.test(dateString)) {
      return false;
    }

    // Dividir la cadena en partes (día, mes, año)
    const parts = dateString.split('-');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Meses en JavaScript son 0-11
    const year = parseInt(parts[2], 10);

    // Crear una fecha con los valores proporcionados
    const date = new Date(year, month, day);

    // Verificar si la fecha es válida
    return (
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    );
  }

  private convertToDateOrNull(dateString) {
    return this.isValidDate(dateString)
      ? new Date(dateString.split('-').reverse().join('-'))
      : null;
  }

  private isValidEnumValue(value: string, enumObject: any): boolean {
    return Object.values(enumObject).includes(value);
  }
}
