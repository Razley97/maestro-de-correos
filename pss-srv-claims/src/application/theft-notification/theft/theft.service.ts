import {
  HttpException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { Theft } from 'src/domain/theft-notification/theft.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Brackets, Repository } from 'typeorm';
import { ClaimFindService } from '../../claim-analysis/manage/services/claim-find.service';
import { ActivateDeactivateTheftDto } from './dto/activate-deactivate-theft.dto';
import { AssignTheftToClaimDto } from './dto/assign-theft-to-claim.dto';
import { FindAllByPlateDto } from './dto/find-all-by-plate.dto';
import { TheftPaginationDto } from './dto/theft.pagination.dto';

@Injectable()
export class TheftService extends BaseService<Theft> {
  private PAGINATION_INITIAL_PAGE = 1;
  private PAGINATION_PAGE_LIMIT = 10;
  constructor(
    @InjectRepository(Theft)
    private readonly theftRepository: Repository<Theft>,

    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    private readonly claimFindService: ClaimFindService,
    private readonly logger: LoggerService,
  ) {
    super(theftRepository);
  }

  async findAllByPlate({ deviceId }: FindAllByPlateDto) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.findAllByClaim`, {
        start: true,
      });

      const queryBuilder = this.theftRepository
        .createQueryBuilder('theft')
        .where('theft.deviceId = :deviceId ', { deviceId })
        .andWhere('theft.isDeleted != :isDeleted', { isDeleted: true })
        .andWhere('theft.isActive = :isActive', { isActive: true })
        .select(['theft.id', 'theft.shortId']);

      const [items, count] = await queryBuilder.getManyAndCount();

      this.logger.customInfo(`${this.getNamespace()}.findAllByClaim`, {
        items,
        count,
      });

      return {
        items,
        count,
      };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findAllByClaim`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  async assignTheftToClaim({
    claimId,
    theftId,
    userId,
    role,
  }: AssignTheftToClaimDto) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.assignTheftToClaim`, {
        start: true,
      });

      await this.claimFindService.isValidPermissionToManageClaim({
        id: claimId,
        role,
        userId,
      });

      const IsExistAnotherClaim = await this.claimRepository.findOne({
        where: { theft: { id: theftId } },
        relations: ['theft'],
      });

      const foundClaim = await this.claimFindService.findOne(claimId);
      const foundTheft = await this.findOne(theftId);

      const { vehicle, claimCause } = foundClaim;

      if (vehicle?.deviceId !== foundTheft?.deviceId) {
        throw new UnprocessableEntityException(
          'The plate (deviceId) of the claim is different from the theft notification',
        );
      }

      if (
        !(
          claimCause.name?.toLocaleLowerCase() ===
            'robo habido (vehículo encontrado)' ||
          claimCause.name?.toLocaleLowerCase() ===
            'robo no habido (vehículo no encontrado)'
        )
      ) {
        throw new NotAcceptableException(
          'The cause of the claim is not a theft',
        );
      }

      //Verificar si la NR esta asociada en otro siniestro y eliminar la relación
      if (IsExistAnotherClaim) {
        IsExistAnotherClaim.theft = null;
        foundTheft.claim = null;
        await this.claimRepository.save(IsExistAnotherClaim);
        await this.theftRepository.save(foundTheft);
      }

      foundClaim.theft = foundTheft;
      await this.claimRepository.save(foundClaim);

      this.logger.customInfo(`${this.getNamespace()}.assignTheftToClaim`, {
        foundClaim,
      });

      return foundClaim;
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.assignTheftToClaim`,
        error,
      );

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  async activateDeactivate({ theftId, isActive }: ActivateDeactivateTheftDto) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.activateDeactivate`, {
        start: true,
      });

      const foundTheft = await this.theftRepository.findOne({
        where: { id: theftId },
      });

      if (!foundTheft) {
        throw new NotFoundException('The Theft id does not exist');
      }

      foundTheft.isActive = isActive;
      const savedTheft = await this.theftRepository.save(foundTheft);

      this.logger.customInfo(`${this.getNamespace()}.activateDeactivate`, {
        savedTheft,
      });

      if (!isActive) {
        const foundClaim = await this.claimRepository.findOne({
          where: { theft: { id: theftId } },
          relations: ['theft'],
        });

        this.logger.customInfo(`${this.getNamespace()}.activateDeactivate`, {
          foundClaim: !!foundClaim,
        });

        if (foundClaim) {
          foundClaim.theft = null;
          const updatedClaim = await this.claimRepository.save(foundClaim);
          this.logger.customInfo(`${this.getNamespace()}.activateDeactivate`, {
            updatedClaim,
          });
        }
      }

      return savedTheft;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.setStatus`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  async findAll({
    page = this.PAGINATION_INITIAL_PAGE,
    limit = this.PAGINATION_PAGE_LIMIT,
    orderBy,
    orderByProperty,
    keyword,
    startDate,
    endDate,
    contractSupervisorName,
  }: TheftPaginationDto) {
    this.logger.customInfo(`${this.getNamespace()}.findAll`, {
      start: true,
    });

    const queryBuilder = this.theftRepository
      .createQueryBuilder('theft')
      .leftJoin('theft.claim', 'claim')
      .where('theft.isDeleted != :isDeleted', { isDeleted: true })
      .select([
        'theft.id',
        'theft.shortId',
        'theft.createdAt',
        'theft.deviceId',
        'theft.customerIdentityNumber',
        'theft.customerName',
        'theft.contractSupervisor',
        'theft.isActive',
        'claim.id',
        'claim.shortId',
      ]);

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where(
            `(
              theft.shortId ILIKE :keyword OR
              theft.deviceId ILIKE :keyword OR
              claim.shortId ILIKE :keyword OR
              theft.customerName ILIKE :keyword OR
              theft.customerIdentityNumber ILIKE :keyword
            )`,
            {
              keyword: `%${keyword}%`,
            },
          );
        }),
      );
    }

    if (startDate) {
      queryBuilder.andWhere('DATE(theft.createdAt) >= :startDate', {
        startDate,
      });
    }

    if (endDate) {
      queryBuilder.andWhere('DATE(theft.createdAt) <= :endDate', {
        endDate,
      });
    }

    if (contractSupervisorName) {
      queryBuilder.andWhere(
        'theft.contractSupervisor = :contractSupervisorName',
        {
          contractSupervisorName,
        },
      );
    }

    const order = this.mapOrderOnQuery(orderByProperty);
    const [items, count] = await queryBuilder
      .take(limit)
      .skip((page - 1) * limit)
      .orderBy(order, orderBy)
      .getManyAndCount();

    this.logger.customInfo(`${this.getNamespace()}.findAll`, {
      found: { count },
    });

    return {
      items,
      count,
    };
  }

  async getSupervisorsFromFindAll({
    orderBy,
    orderByProperty,
    keyword,
    startDate,
    endDate,
    contractSupervisorName,
  }: TheftPaginationDto) {
    this.logger.customInfo(`${this.getNamespace()}.getSupervisorsFromFindAll`, {
      start: true,
    });

    const queryBuilder = this.theftRepository
      .createQueryBuilder('theft')
      .leftJoin('theft.claim', 'claim')
      .where('theft.isDeleted != :isDeleted', { isDeleted: true })
      .select([
        'theft.id',
        'theft.shortId',
        'theft.createdAt',
        'theft.deviceId',
        'theft.customerIdentityNumber',
        'theft.customerName',
        'theft.contractSupervisor',
        'theft.isActive',
        'claim.id',
        'claim.shortId',
      ]);

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where(
            `(
              theft.shortId ILIKE :keyword OR
              theft.deviceId ILIKE :keyword OR
              claim.shortId ILIKE :keyword OR
              theft.customerName ILIKE :keyword OR
              theft.customerIdentityNumber ILIKE :keyword
            )`,
            {
              keyword: `%${keyword}%`,
            },
          );
        }),
      );
    }

    if (startDate) {
      queryBuilder.andWhere('DATE(theft.createdAt) >= :startDate', {
        startDate,
      });
    }

    if (endDate) {
      queryBuilder.andWhere('DATE(theft.createdAt) <= :endDate', {
        endDate,
      });
    }

    if (contractSupervisorName) {
      queryBuilder.andWhere(
        'theft.contractSupervisor = :contractSupervisorName',
        {
          contractSupervisorName,
        },
      );
    }

    const order = this.mapOrderOnQuery(orderByProperty);
    const items = await queryBuilder.orderBy(order, orderBy).getMany();

    this.logger.customInfo(`${this.getNamespace()}.getSupervisorFromFindAll`, {
      found: { items },
    });

    return this.getContractSupervisors(items);
  }

  private getContractSupervisors(thefts: Theft[]) {
    const contractSupervisors = new Set();

    thefts.forEach((theft) => {
      const supervisorName = theft?.contractSupervisor;
      if (supervisorName?.length > 1) {
        contractSupervisors.add(supervisorName);
      }
    });

    return Array.from(contractSupervisors);
  }

  async findOne(id: string) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.findOne`, {
        id,
      });

      const existingTheft = await this.theftRepository
        .createQueryBuilder('theft')
        .where('theft.id = :id', { id })
        .andWhere('theft.isDeleted != :isDeleted', {
          isDeleted: true,
        })
        .leftJoinAndSelect('theft.claim', 'claim')
        .select([
          'theft.id',
          'theft.shortId',
          'theft.createdAt',
          'theft.deviceId',
          'theft.fullName',
          'theft.phoneNumber',
          'theft.emails',
          'theft.hasGps',
          'theft.customerIdentityNumber',
          'theft.customerName',
          'theft.contractSupervisor',
          'theft.observations',
          'theft.isActive',
          'claim.id',
          'claim.shortId',
        ])
        .getOne();

      this.logger.customInfo(`${this.getNamespace()}.findOne`, {
        found: true,
      });
      return existingTheft;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  async findLastByPatent(patent: string) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.findLastByPatent`, {
        patent,
      });

      const currentDate = DateTime.now().setZone('America/Santiago');
      const tenDaysAgo = currentDate.minus({ days: 1 }).toFormat('yyyy-MM-dd');

      const existingTheft = await this.theftRepository
        .createQueryBuilder('theft')
        .leftJoinAndSelect('theft.claim', 'claim')
        .where('theft.isDeleted != :isDeleted', {
          isDeleted: true,
        })
        .select([
          'theft.id',
          'theft.shortId',
          'theft.createdAt',
          'theft.deviceId',
          'theft.fullName',
          'theft.phoneNumber',
          'theft.emails',
          'theft.hasGps',
          'theft.customerIdentityNumber',
          'theft.customerName',
          'theft.contractSupervisor',
          'theft.observations',
          'claim.id',
          'claim.shortId',
        ])
        .where('theft.deviceId = :patent', { patent })
        .andWhere('theft.createdAt >= :tenDaysAgo', { tenDaysAgo })
        .orderBy('theft.createdAt', 'DESC')
        .getOne();

      if (!existingTheft) {
        throw new NotFoundException('The Theft id does not exist');
      }

      this.logger.customInfo(`${this.getNamespace()}.findOne`, {
        found: true,
      });
      return existingTheft;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  private mapOrderOnQuery(orderByProperty: string) {
    switch (orderByProperty) {
      case 'shortId':
        return `theft.${orderByProperty}`;
      case 'createdAt':
        return `theft.${orderByProperty}`;
      case 'deviceId':
        return `theft.${orderByProperty}`;
      case 'customerIdentityNumber':
        return `theft.${orderByProperty}`;
      case 'customerName':
        return `theft.${orderByProperty}`;
      case 'contractSupervisor':
        return `theft.${orderByProperty}`;
      case 'claim.shortId':
        return 'claim.shortId';
      default:
        return `theft.createdAt`;
    }
  }
}
