import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { S3Sites } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { DamageTypeEnum } from 'src/domain/legacy-claim-declaration/third-party-involved/enum/damage-type.enum';
import { OrderByEnum } from 'src/infraestructure/common/base.pagination.dto';
import { BaseService } from 'src/infraestructure/common/base.service';
import { RolesEnum } from 'src/infraestructure/common/enums/rol-type.enum';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Brackets, Repository } from 'typeorm';
import { CommonDocsService } from '../../../infraestructure/external-services/common-docs-service/common-docs.service';
import { ClaimPaginationDto } from './dto/claim.pagination.dto';
import { GetClaimsReportDto } from './dto/get.claims-report.dto';

@Injectable()
export class ClaimDashboardService extends BaseService<Claim> {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    private readonly commonDocsService: CommonDocsService,
    private readonly logger: LoggerService,
  ) {
    super(claimRepository);
  }

  async findSupervisorList() {
    const supervisors = (
      await this.claimRepository.find({
        relations: ['serviceOrder'],
      })
    )
      .map((claim) => claim.serviceOrder?.contractSupervisor)
      .filter((contractSupervisor) => !!contractSupervisor);

    return [...new Set(supervisors)];
  }

  private convertClaimToLocalTime(claim: Claim, timezone = 'America/Santiago') {
    return {
      ...claim,
      createdAt: DateTime.fromISO(claim.createdAt.toISOString(), {
        zone: 'UTC',
      })
        .setZone(timezone)
        .toISO(),
    };
  }

  async findAll({
    page = 1,
    limit = 15,
    orderBy = OrderByEnum.DESC,
    orderByProperty = 'claim.createdAt',
    keyword,
    fromDate,
    untilDate,
    claimType,
    claimWarranty,
    analystId,
    claimStatus = undefined,
    contractSupervisor,
    role,
    userId,
  }: ClaimPaginationDto) {
    try {
      const queryBuilder = this.claimRepository
        .createQueryBuilder('claim')
        .leftJoinAndSelect('claim.user', 'user')
        .leftJoinAndSelect('claim.address', 'address')
        .leftJoinAndSelect('address.commune', 'commune')
        .leftJoinAndSelect('commune.region', 'region')
        .leftJoinAndSelect('claim.declarant', 'declarant')
        .leftJoinAndSelect('claim.driver', 'driver')
        .leftJoinAndSelect('claim.policeReport', 'policeReport')
        .leftJoinAndSelect('claim.signages', 'signages')
        .leftJoinAndSelect('claim.vehicle', 'vehicle')
        .leftJoinAndSelect('claim.claimStatus', 'claimStatus')
        .leftJoinAndSelect('claim.claimCause', 'claimCause')
        .leftJoinAndSelect('claimCause.claimType', 'claimType')
        .leftJoinAndSelect('claim.serviceOrder', 'serviceOrder')
        .leftJoinAndSelect('claim.generalManagement', 'generalManagement')
        .leftJoinAndSelect('claim.totalLossAnalysis', 'totalLossAnalysis')
        .leftJoinAndSelect('claim.thirdPartyInvolved', 'thirdPartyInvolved')
        .leftJoinAndSelect(
          'thirdPartyInvolved.thirdPartyInvolvedInformation',
          'thirdPartyInvolvedInformation',
        )
        .leftJoinAndSelect(
          'thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
          'thirdPartyVehicleInformation',
        )
        .leftJoinAndSelect(
          'thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          'thirdPartyPersonOrPropertyInformation',
        )
        .leftJoinAndSelect('claim.theft', 'theft');

      if (keyword) {
        queryBuilder.andWhere(
          new Brackets((qb) => {
            qb.where('(declarant.customerIdentityNumber ILIKE :keyword)', {
              keyword: `%${keyword}%`,
            });
            qb.orWhere('declarant.customerName ILIKE :customerName', {
              customerName: `%${keyword}%`,
            });
            qb.orWhere('serviceOrder.osId ILIKE :osId', {
              osId: `%${keyword}%`,
            });
            qb.orWhere('claim.shortId ILIKE :shortId', {
              shortId: `%${keyword}%`,
            });
            qb.orWhere('theft.shortId ILIKE :shortId', {
              shortId: `%${keyword}%`,
            });
            qb.orWhere('user.fullname ILIKE :fullname', {
              fullname: `%${keyword}%`,
            });
            qb.orWhere(
              'serviceOrder.contractSupervisor ILIKE :contractSupervisor',
              {
                contractSupervisor: `%${keyword}%`,
              },
            );
            qb.orWhere('vehicle.deviceId ILIKE :deviceId', {
              deviceId: `%${keyword}%`,
            });
            qb.orWhere('claimCause.name ILIKE :claimCause', {
              claimCause: `%${keyword}%`,
            });
          }),
        );
      }

      if (contractSupervisor) {
        queryBuilder.andWhere(
          'serviceOrder.contractSupervisor = :contractSupervisor',
          {
            contractSupervisor,
          },
        );
      }

      if (claimWarranty) {
        queryBuilder.andWhere('serviceOrder.claimWarranty = :claimWarranty', {
          claimWarranty,
        });
      }

      if (claimType) {
        queryBuilder.andWhere('claimType.name = :claimType', {
          claimType,
        });
      }

      if (fromDate && untilDate) {
        queryBuilder.andWhere(
          'claim.createdAt BETWEEN :fromDate AND :untilDate',
          {
            fromDate: `${fromDate} 00:00:00`,
            untilDate: `${untilDate} 23:59:59`,
          },
        );
      } else if (fromDate) {
        queryBuilder.andWhere('claim.createdAt >= :fromDate', {
          fromDate: `${fromDate} 00:00:00`,
        });
      } else if (untilDate) {
        queryBuilder.andWhere('claim.createdAt <= :untilDate', {
          untilDate: `${untilDate} 23:59:59`,
        });
      }

      if (analystId)
        queryBuilder.andWhere('user.id = :analystId', { analystId });

      if (claimStatus && claimStatus.trim() === ClaimStatusEnum.ACCEPTED) {
        queryBuilder.andWhere(
          new Brackets((qb) => {
            qb.where('claimStatus.name = :status1', {
              status1: ClaimStatusEnum.ACCEPTED,
            }).orWhere('claimStatus.name = :status2', {
              status2: ClaimStatusEnum.INTERNAL_LOSS,
            }).orWhere('claimStatus.name = :status3', {
              status3: ClaimStatusEnum.EXCEPTIONAL_ACCEPTED,
            });
            
          }),
        );
      }

      if (claimStatus && claimStatus.trim() === 'NO ACOGIDO') {
        queryBuilder.andWhere('claimStatus.name IN (:...statuses)', {
          statuses: [
            ClaimStatusEnum.NOT_ACCEPTED,
            ClaimStatusEnum.NOT_REPORTED,
          ],
        });
      }

      if (
        claimStatus &&
        claimStatus !== 'ACOGIDO' &&
        claimStatus !== 'NO ACOGIDO'
      ) {
        queryBuilder.andWhere('claimStatus.name = :claimStatus', {
          claimStatus,
        });
      }

      // Aquí implementamos la lógica adicional utilizando subconsultas
      if (
        !claimStatus &&
        !(role === RolesEnum.PSS_ADMIN || role === RolesEnum.PSS_VISITOR)
      ) {
        this.logger.customInfo('CLAIM STATUS', { claimStatus });

        const joinedSubQuery = this.claimRepository
          .createQueryBuilder('joinedClaim')
          .select('joinedClaim.id')
          .leftJoin('joinedClaim.claimStatus', 'claimStatus')
          .where('claimStatus.name = :status', {
            status: ClaimStatusEnum.JOINED,
          });

        const otherStatusSubQuery = this.claimRepository
          .createQueryBuilder('otherClaim')
          .select('otherClaim.id')
          .leftJoin('otherClaim.claimStatus', 'claimStatus')
          .where('claimStatus.name != :status', {
            status: ClaimStatusEnum.JOINED,
          })
          .andWhere('otherClaim.user.id = :userId', { userId });

        queryBuilder
          .andWhere(
            new Brackets((qb) => {
              qb.where(`claim.id IN (${joinedSubQuery.getQuery()})`).orWhere(
                `claim.id IN (${otherStatusSubQuery.getQuery()})`,
              );
            }),
          )
          .setParameters({ status: ClaimStatusEnum.JOINED, userId });

        if (limit === 9999) {
          const chunkSize = 10000;
          let offset = 0;
          let allClaims = [];
          let count = 0;
          let hasMore = true;

          while (hasMore) {
            const [claims, currentCount] = await queryBuilder
              .orderBy(this.mapOrderOnQuery(orderByProperty), orderBy)
              .skip(offset)
              .take(chunkSize)
              .getManyAndCount();

            allClaims = [...allClaims, ...claims];
            offset += chunkSize;
            count = currentCount;

            if (claims.length < chunkSize) {
              hasMore = false;
            }
          }

          const formattedClaims = allClaims.map((claim) =>
            this.convertClaimToLocalTime(claim),
          );

          return {
            claims: formattedClaims,
            count,
          };
        }

        const [claims, count] = await queryBuilder
          .take(limit)
          .skip((page - 1) * limit)
          .orderBy(this.mapOrderOnQuery(orderByProperty), orderBy)
          .getManyAndCount();

        const formattedClaims = claims.map((claim) =>
          this.convertClaimToLocalTime(claim),
        );

        return {
          claims: formattedClaims,
          count,
        };
      }

      const isNotAdminOrVisitor = !(
        role === RolesEnum.PSS_ADMIN || role === RolesEnum.PSS_VISITOR
      );
      const isNotJoinedStatus = claimStatus !== ClaimStatusEnum.JOINED;

      if (isNotAdminOrVisitor && isNotJoinedStatus) {
        queryBuilder.andWhere('claim.user.id = :userId', { userId });
      }

      if (limit === 9999) {
        const chunkSize = 10000;
        let offset = 0;
        let allClaims = [];
        let count = 0;
        let hasMore = true;

        while (hasMore) {
          const [claims, currentCount] = await queryBuilder
            .orderBy(this.mapOrderOnQuery(orderByProperty), orderBy)
            .skip(offset)
            .take(chunkSize)
            .getManyAndCount();

          allClaims = [...allClaims, ...claims];
          offset += chunkSize;
          count = currentCount;

          if (claims.length < chunkSize) {
            hasMore = false;
          }
        }

        const formattedClaims = allClaims.map((claim) =>
          this.convertClaimToLocalTime(claim),
        );

        return {
          claims: formattedClaims,
          count,
        };
      }

      const [claims, count] = await queryBuilder
        .take(limit)
        .skip((page - 1) * limit)
        .orderBy(this.mapOrderOnQuery(orderByProperty), orderBy)
        .getManyAndCount();

      const formattedClaims = claims.map((claim) =>
        this.convertClaimToLocalTime(claim),
      );

      return {
        claims: formattedClaims,
        count,
      };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findAll ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async exportToExcel({
    orderBy = OrderByEnum.DESC,
    orderByProperty = 'claim.createdAt',
    keyword,
    fromDate,
    untilDate,
    claimType,
    claimWarranty,
    analystId,
    claimStatus,
    contractSupervisor,
    role,
    userId,
  }: ClaimPaginationDto) {
    try {
      const { claims } = await this.findAll({
        limit: 9999,
        orderBy,
        orderByProperty,
        keyword,
        fromDate,
        untilDate,
        claimType,
        claimWarranty,
        analystId,
        claimStatus,
        contractSupervisor,
        role,
        userId,
      });

      const filename = `siniestros_${DateTime.now().toFormat('dd-MM-yyyy')}`;

      return this.commonDocsService.exportObjectListToExcel({
        data: this.mapExcelClaimList(claims),
        site: S3Sites.PSS,
        filename,
      });
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `${this.getNamespace()}.exportToExcel ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async getClaimsStatusReport({
    userId,
    role,
    fromDate,
    untilDate,
    analystId,
    keyword,
    claimType,
    claimWarranty,
    contractSupervisor,
  }: GetClaimsReportDto) {
    try {
      const queryBuilder = this.buildBaseQuery();

      this.applyFilters(queryBuilder, {
        contractSupervisor,
        fromDate,
        untilDate,
        claimWarranty,
        claimType,
        analystId,
        keyword,
      });

      if (!(role == RolesEnum.PSS_ADMIN || role == RolesEnum.PSS_VISITOR)) {
        return await this.getCountsForUser(queryBuilder, userId);
      } else {
        return await this.getCountsForAdmin(queryBuilder);
      }
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.getClaimsStatusReport ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  private buildBaseQuery() {
    return this.claimRepository
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.user', 'user')
      .leftJoinAndSelect('claim.address', 'address')
      .leftJoinAndSelect('address.commune', 'commune')
      .leftJoinAndSelect('commune.region', 'region')
      .leftJoinAndSelect('claim.declarant', 'declarant')
      .leftJoinAndSelect('claim.driver', 'driver')
      .leftJoinAndSelect('claim.policeReport', 'policeReport')
      .leftJoinAndSelect('claim.signages', 'signages')
      .leftJoinAndSelect('claim.vehicle', 'vehicle')
      .leftJoinAndSelect('claim.claimStatus', 'claimStatus')
      .leftJoinAndSelect('claim.claimCause', 'claimCause')
      .leftJoinAndSelect('claimCause.claimType', 'claimType')
      .leftJoinAndSelect('claim.serviceOrder', 'serviceOrder')
      .leftJoinAndSelect('claim.generalManagement', 'generalManagement')
      .leftJoinAndSelect('claim.totalLossAnalysis', 'totalLossAnalysis')
      .leftJoinAndSelect('claim.thirdPartyInvolved', 'thirdPartyInvolved')
      .leftJoinAndSelect('claim.theft', 'theft');
  }

  private applyFilters(queryBuilder, filters) {
    const {
      contractSupervisor,
      fromDate,
      untilDate,
      claimWarranty,
      claimType,
      analystId,
      keyword,
    } = filters;

    if (contractSupervisor) {
      queryBuilder.andWhere(
        'serviceOrder.contractSupervisor = :contractSupervisor',
        { contractSupervisor },
      );
    }

    if (fromDate && untilDate) {
      queryBuilder.andWhere(
        'claim.createdAt BETWEEN :fromDate AND :untilDate',
        {
          fromDate: `${fromDate} 00:00:00`,
          untilDate: `${untilDate} 23:59:59`,
        },
      );
    } else if (fromDate) {
      queryBuilder.andWhere('claim.createdAt >= :fromDate', {
        fromDate: `${fromDate} 00:00:00`,
      });
    } else if (untilDate) {
      queryBuilder.andWhere('claim.createdAt <= :untilDate', {
        untilDate: `${untilDate} 23:59:59`,
      });
    }

    if (claimWarranty) {
      queryBuilder.andWhere('serviceOrder.claimWarranty = :claimWarranty', {
        claimWarranty,
      });
    }

    if (claimType) {
      queryBuilder.andWhere('claimType.name = :claimType', { claimType });
    }

    if (analystId) {
      queryBuilder.andWhere('user.id = :analystId', { analystId });
    }

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('(declarant.customerIdentityNumber ILIKE :keyword)', {
            keyword: `%${keyword}%`,
          });
          qb.orWhere('declarant.customerName ILIKE :customerName', {
            customerName: `%${keyword}%`,
          });
          qb.orWhere('serviceOrder.osId ILIKE :osId', {
            osId: `%${keyword}%`,
          });
          qb.orWhere('claim.shortId ILIKE :shortId', {
            shortId: `%${keyword}%`,
          });
          qb.orWhere('theft.shortId ILIKE :shortId', {
            shortId: `%${keyword}%`,
          });
          qb.orWhere('user.fullname ILIKE :fullname', {
            fullname: `%${keyword}%`,
          });
          qb.orWhere(
            'serviceOrder.contractSupervisor ILIKE :contractSupervisor',
            { contractSupervisor: `%${keyword}%` },
          );
          qb.orWhere('vehicle.deviceId ILIKE :deviceId', {
            deviceId: `%${keyword}%`,
          });
          qb.orWhere('claimCause.name ILIKE :claimCause', {
            claimCause: `%${keyword}%`,
          });
        }),
      );
    }
  }

  private async getCountsForUser(queryBuilder, userId) {
    const [joined, inProgress, accepted, notAccepted, nulls] =
      await Promise.all([
        queryBuilder
          .clone()
          .andWhere('claimStatus.name = :joined', {
            joined: ClaimStatusEnum.JOINED,
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('user.id = :userId', { userId })
          .andWhere('claimStatus.name = :inProgress', {
            inProgress: ClaimStatusEnum.IN_PROGRESS,
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('user.id = :userId', { userId })
          .andWhere('claimStatus.name IN (:...statuses)', {
            statuses: [ClaimStatusEnum.ACCEPTED, ClaimStatusEnum.INTERNAL_LOSS, ClaimStatusEnum.EXCEPTIONAL_ACCEPTED],
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('user.id = :userId', { userId })
          .andWhere('claimStatus.name IN (:...statuses)', {
            statuses: [
              ClaimStatusEnum.NOT_ACCEPTED,
              ClaimStatusEnum.NOT_REPORTED,
            ],
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('user.id = :userId', { userId })
          .andWhere('claimStatus.name = :null', {
            null: ClaimStatusEnum.NULL,
          })
          .getCount(),
      ]);

    this.logger.customInfo('getCountsForUser', { joined, inProgress, accepted, notAccepted, nulls });
    return { joined, inProgress, accepted, notAccepted, nulls };
  }

  private async getCountsForAdmin(queryBuilder) {
    const [joined, inProgress, accepted, notAccepted, nulls] =
      await Promise.all([
        queryBuilder
          .clone()
          .andWhere('claimStatus.name = :joined', {
            joined: ClaimStatusEnum.JOINED,
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('claimStatus.name = :inProgress', {
            inProgress: ClaimStatusEnum.IN_PROGRESS,
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('claimStatus.name IN (:...statuses)', {
            statuses: [ClaimStatusEnum.ACCEPTED, ClaimStatusEnum.INTERNAL_LOSS, ClaimStatusEnum.EXCEPTIONAL_ACCEPTED],
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('claimStatus.name IN (:...statuses)', {
            statuses: [
              ClaimStatusEnum.NOT_ACCEPTED,
              ClaimStatusEnum.NOT_REPORTED,
            ],
          })
          .getCount(),
        queryBuilder
          .clone()
          .andWhere('claimStatus.name = :null', {
            null: ClaimStatusEnum.NULL,
          })
          .getCount(),
      ]);

    this.logger.customInfo('getCountsForAdmin', { joined, inProgress, accepted, notAccepted, nulls });
    return { joined, inProgress, accepted, notAccepted, nulls };
  }

  private mapExcelClaimList(claims: any[]) {
    return claims.map(
      ({
        shortId,
        createdAt,
        claimDate,
        claimTime,
        claimCause,
        hasAPoliceReport,
        description,
        vehicleDamageComponents,
        additionalNotes,
        user,
        address,
        declarant,
        driver,
        policeReport,
        signages,
        vehicle,
        claimStatus,
        serviceOrder,
        generalManagement,
        totalLossAnalysis,
        theft,
        thirdPartyInvolved,
      }) => {
        const thirdPartiesList = [];

        thirdPartyInvolved?.thirdPartyInvolvedInformation?.forEach(
          (element, index) => {
            const parseElement = {};
            if (
              element?.thirdPartyVehicleInformation &&
              element?.damageType === DamageTypeEnum.VEHICLE
            ) {
              parseElement[`Tercero_${index}_Tipo_Daño`] = element?.damageType;
              parseElement[`Tercero_${index}_Descripcion_Daño`] =
                element?.thirdPartyVehicleInformation?.damageDescription;
              parseElement[`Tercero_${index}_Patente`] =
                element?.thirdPartyVehicleInformation?.vehiclePlate;
              parseElement[`Tercero_${index}_Rut`] =
                element?.thirdPartyVehicleInformation?.identityNumber;
              parseElement[`Tercero_${index}_Nombre_Completo`] =
                element?.thirdPartyVehicleInformation?.thirdPartyFullName;
              parseElement[`Tercero_${index}_Telefono`] =
                element?.thirdPartyVehicleInformation?.phoneNumber;
              parseElement[`Tercero_${index}_Email`] =
                element?.thirdPartyVehicleInformation?.email;
              parseElement[`Tercero_${index}_Seguro`] = element
                ?.thirdPartyVehicleInformation?.hasInsurance
                ? 'SI'
                : 'NO';
              parseElement[`Tercero_${index}_Alcoholemia`] = element
                ?.thirdPartyVehicleInformation?.alcoholTestConducted
                ? 'SI'
                : 'NO';
            }

            if (
              element?.thirdPartyPersonOrPropertyInformation &&
              element?.damageType === DamageTypeEnum.PERSON_OR_PROPERTY
            ) {
              parseElement[`Tercero_${index}_Tipo_Daño`] = element?.damageType;
              parseElement[`Tercero_${index}_Detalle_Daño`] =
                element?.thirdPartyPersonOrPropertyInformation?.damageDescription;
              parseElement[`Tercero_${index}_Tipo_De_Bien_o_Lesion_fisica`] =
                element?.thirdPartyPersonOrPropertyInformation?.damageDetail;
              parseElement[`Tercero_${index}_Nombre_De_Contacto`] =
                element?.thirdPartyPersonOrPropertyInformation?.contactName;
              parseElement[`Tercero_${index}_Telefono_De_Contacto`] =
                element?.thirdPartyPersonOrPropertyInformation?.phoneContact;
              parseElement[`Tercero_${index}_Otro_Dato`] =
                element?.thirdPartyPersonOrPropertyInformation?.additionalNotes;
            }

            thirdPartiesList.push(parseElement);
          },
        );

        const claimProps = {
          ID_Siniestro: shortId,
          ID_Aviso_Robo: theft?.shortId ?? '',
          Fecha_Declaracion: this.isValidISODate(createdAt)
            ? DateTime.fromISO(createdAt as any).toFormat('dd/MM/yyyy HH:mm')
            : createdAt ?? '',
          Fecha_Siniestro: this.isValidISODate(claimDate)
            ? `${DateTime.fromISO(claimDate as any).toFormat('dd/MM/yyyy')} ${
                claimTime ?? ''
              }`
            : `${claimDate ?? ''} ${claimTime ?? ''}`,
          Causa_Siniestro: claimCause?.name || '',
          Tipo_Siniestro: claimCause?.claimType?.name || '',
          Reporte_Policial: hasAPoliceReport ? 'SI' : 'NO',
          Descripcion_Dano: description || '',
          Componentes_Vehiculo: vehicleDamageComponents || '',
          Notas_Adicionales: additionalNotes || '',
          Analista: user?.fullname || '',
          Direccion: `${address?.streetAndNumber ?? ''} ${
            address?.city ?? ''
          }, ${address?.commune?.region.name ?? ''}`,

          ID_Declarante: declarant?.declarantIdentityNumber ?? '',
          Nombre_Declarante: declarant?.declarantFullName,
          ID_Empresa: declarant?.customerIdentityNumber,
          Nombre_Empresa: declarant?.customerName,
          Correos_Declarante: declarant?.emails?.toString(),
          Telefono_Declarante: declarant?.phoneNumber,

          ID_Conductor: driver?.identityNumber,
          Nombre_Conductor: driver?.fullName,
          Telefono_Conductor: driver?.phoneNumber,
          Correo_Conductor: driver?.emails?.toString(),
          Culpable: driver?.isConsideredGuilty ? 'SI' : 'NO',
          Licencia_Valida: driver?.hasValidLicense ? 'SI' : 'NO',
          Licencia_Vigente_Desde: this.isValidISODate(
            driver?.licenseValidityStartDate,
          )
            ? DateTime.fromISO(
                driver?.licenseValidityStartDate as any,
              ).toFormat('dd/MM/yyyy')
            : driver?.licenseValidityStartDate ?? '',
          Licencia_Vigente_Hasta: this.isValidISODate(
            driver?.licenseValidityEndDate,
          )
            ? DateTime.fromISO(driver?.licenseValidityEndDate).toFormat(
                'dd/MM/yyyy',
              )
            : driver?.licenseValidityEndDate ?? '',
          Estacion_Policia: policeReport?.policeStationReference,
          Fecha_Parte_Policial: this.isValidISODate(policeReport?.reportDate)
            ? DateTime.fromISO(policeReport?.reportDate as any).toFormat(
                'dd/MM/yyyy',
              )
            : policeReport?.reportDate ?? '',
          ID_Parte_Policial: policeReport?.policeReportNumber,
          Citacion_Juzgado: policeReport?.hasACourtDate ? 'SI' : 'NO',
          Licencia_Retenida: policeReport?.hasARetainedLicense ? 'SI' : 'NO',
          Alcoholemia: policeReport?.alcoholTestConducted ? 'SI' : 'NO',
          Lesionados: policeReport?.InjuriesOcurred ? 'SI' : 'NO',
          Senaletica: signages?.map((item) => item?.name).join(','),

          Patente: vehicle?.deviceId,
          Año: vehicle?.year,
          Modelo: vehicle?.model,
          Marca: vehicle?.brand,
          Vehiculo_Activo: vehicle?.isActive ? 'SI' : 'NO',

          Estado: claimStatus?.name,

          OS: serviceOrder?.osId,
          Tipo_OS: serviceOrder?.osType,
          Descripcion_OS: serviceOrder?.osTypeDescription,
          Numero_Poliza: serviceOrder?.policyNumber,
          Prima: serviceOrder?.prime,
          Deducible: serviceOrder?.deductible,
          Grupo_OS: serviceOrder?.osGroup,
          Reclamacion_Garantia: serviceOrder?.claimWarranty,
          Supervisor: serviceOrder?.contractSupervisor,
          Correo_Supervisor: serviceOrder?.contractSupervisorEmail,
          Cia_Seguros_ID: serviceOrder?.insuranceCompanyClaimId,
          Fecha_Entrada_Taller:
            serviceOrder?.workshopEntryDate &&
            DateTime.fromISO(serviceOrder?.workshopEntryDate as any).toFormat(
              'dd/MM/yyyy',
            ) !== '31/12/1969'
              ? DateTime.fromISO(
                  serviceOrder?.workshopEntryDate as any,
                ).toFormat('dd/MM/yyyy')
              : '',
          Fecha_Salida_Taller:
            serviceOrder?.workshopDepartureDate &&
            DateTime.fromISO(
              serviceOrder?.workshopDepartureDate as any,
            ).toFormat('dd/MM/yyyy') !== '31/12/1969'
              ? DateTime.fromISO(
                  serviceOrder?.workshopDepartureDate as any,
                ).toFormat('dd/MM/yyyy')
              : '',
          Dias_En_Taller: serviceOrder?.daysInWorkshop,
          Costo_Siniestro: serviceOrder?.claimCost,
          Detalle_Danos: serviceOrder?.damageDetails,

          Caso_Legal: generalManagement?.createLegalCase ? 'SI' : 'NO',
          Categoria_Siniestro: generalManagement?.claimCategory,
          Fecha_Preventivo_1:
            generalManagement?.mailSendingDate1 &&
            DateTime.fromISO(
              generalManagement?.mailSendingDate1 as any,
            ).toFormat('dd/MM/yyyy'),
          Fecha_Preventivo_2:
            generalManagement?.mailSendingDate2 &&
            DateTime.fromISO(
              generalManagement?.mailSendingDate2 as any,
            ).toFormat('dd/MM/yyyy'),
          Fecha_Preventivo_3:
            generalManagement?.mailSendingDate3 &&
            DateTime.fromISO(
              generalManagement?.mailSendingDate3 as any,
            ).toFormat('dd/MM/yyyy'),
          Acogido_Excepcional: generalManagement?.isReceivedExceptionally
            ? 'SI'
            : 'NO',
          Notas_Acogido_Excepcional:
            generalManagement?.receivedExceptionallyNote,
          Numero_Reserva_Rac: generalManagement?.racReservationNumber,
          Conductor_Autorizado: generalManagement?.authorizedDriver
            ? 'SI'
            : 'NO',
          Retiro_Vehiculo: generalManagement?.rescuedVehicle ? 'SI' : 'NO',
          Fecha_Retiro_Vehiculo:
            generalManagement?.rescuedVehicleDate &&
            DateTime.fromISO(
              generalManagement?.rescuedVehicleDate as any,
            ).toFormat('dd/MM/yyyy') !== '31/12/1969'
              ? DateTime.fromISO(
                  generalManagement?.rescuedVehicleDate as any,
                ).toFormat('dd/MM/yyyy')
              : '',

          Lugar_Retiro_Vehiculo: generalManagement?.rescuedVehicleLocation,

          Tipo_Perdida_Total: totalLossAnalysis?.lossType,
          Descripcion_PT: totalLossAnalysis?.lossDescription,
          Cobertura: totalLossAnalysis?.coverage,
          Fecha_Decretada:
            totalLossAnalysis?.lossDeclaredDate &&
            DateTime.fromISO(
              totalLossAnalysis?.lossDeclaredDate as any,
            ).toFormat('dd/MM/yyyy') !== '31/12/1969'
              ? DateTime.fromISO(
                  totalLossAnalysis?.lossDeclaredDate as any,
                ).toFormat('dd/MM/yyyy')
              : '',
          Ubicacion_PT: totalLossAnalysis?.lossLocation,
          Robo_Reportado: totalLossAnalysis?.reportedTheft ? 'SI' : 'NO',
          Tiene_GPS: totalLossAnalysis?.hasGps ? 'SI' : 'NO',
          Compania_GPS: totalLossAnalysis?.gpsCompany,
          Estado_GPS: totalLossAnalysis?.gpsStatus,
          Gestion_PT: totalLossAnalysis?.lossManage ? 'SI' : 'NO',
          Llaves: totalLossAnalysis?.hasKeys ? 'SI' : 'NO',
          Fecha_Recepcion_Llaves:
            totalLossAnalysis?.dateKeysReceived &&
            DateTime.fromISO(
              totalLossAnalysis?.dateKeysReceived as any,
            ).toFormat('dd/MM/yyyy') !== '31/12/1969'
              ? DateTime.fromISO(
                  totalLossAnalysis?.dateKeysReceived as any,
                ).toFormat('dd/MM/yyyy')
              : '',
          Nombre_Receptor_Llaves: totalLossAnalysis?.receptorKeysName,
          Vehiculo_Hallado: totalLossAnalysis?.foundVehicle ? 'SI' : 'NO',
          Fecha_Hallazgo:
            totalLossAnalysis?.foundVehicleDate &&
            DateTime.fromISO(
              totalLossAnalysis?.foundVehicleDate as any,
            ).toFormat('dd/MM/yyyy') !== '31/12/1969'
              ? DateTime.fromISO(
                  totalLossAnalysis?.foundVehicleDate as any,
                ).toFormat('dd/MM/yyyy')
              : '',
          Parte_Hallazgo: totalLossAnalysis?.foundVehicleReport,
          Parte_Enviado_Por: totalLossAnalysis?.foundVehicleReportSentBy,

          Autos_y_Otros_Bienes_Involucrados:
            thirdPartyInvolved?.propertyInvolved ? 'SI' : 'NO',
          Terceros_Con_Lesiones_Corporales: thirdPartyInvolved?.peopleInjured
            ? 'SI'
            : 'NO',
          Tiene_Informacion_Del_Tercero:
            thirdPartyInvolved?.thirdPartyInformationAvailable ? 'SI' : 'NO',
        };

        if (thirdPartiesList) {
          const thirdPartiesProps = {
            ...thirdPartiesList?.reduce((acc, curr) => {
              Object.keys(curr).forEach((key) => {
                acc[key] = curr[key];
              });
              return acc;
            }, {}),
          };
          console.log('thirdPartiesProps', thirdPartiesProps);
          return { ...claimProps, ...thirdPartiesProps };
        }

        return claimProps;
      },
    );
  }

  private isValidISODate(date: string | null | undefined): boolean {
    if (date === null || date === undefined) {
      return false;
    }

    const dateObject = new Date(date);
    return dateObject instanceof Date && !isNaN(dateObject.getTime());
  }

  private addDayToDate(date) {
    const dateWithAddedDay = new Date(date);
    dateWithAddedDay.setDate(date.getDate() + 1);
    return dateWithAddedDay;
  }

  private mapOrderOnQuery(orderByProperty: string) {
    switch (orderByProperty) {
      case 'shortId':
        return `claim.${orderByProperty}`;
      case 'createdAt':
        return `claim.${orderByProperty}`;
      case 'claimDate':
        return `claim.${orderByProperty}`;
      case 'customerIdentityNumber':
        return `declarant.${orderByProperty}`;
      case 'customerName':
        return `declarant.${orderByProperty}`;
      case 'claimType':
        return `claimType.name`;
      case 'os':
        return `serviceOrder.osId`;
      case 'claimWarranty':
        return `serviceOrder.${orderByProperty}`;
      case 'contractSupervisor':
        return `serviceOrder.${orderByProperty}`;
      case 'legalCase':
        return `generalManagement.createLegalCase`;
      case 'totalLossManage':
        return `totalLossAnalysis.lossManage`;
      case 'analyst':
        return `user.fullname`;
      case 'legalCase':
        return `generalManagement.createLegalCase`;
      case 'lossManage':
        return `totalLossAnalysis.lossManage`;
      case 'theft':
        return `theft.shortId`;
      case 'deviceId':
        return `vehicle.deviceId`;
      case 'claimStatus':
        return `claimStatus.name`;
      case 'claimCause':
        return `claimCause.name`;
      case 'thirdPartyInvolved':
        return `thirdPartyInvolved.propertyInvolved`;
      case 'lastDocumentDate':
        return `claim.${orderByProperty}`;
      default:
        return `claim.createdAt`;
    }
  }
}
