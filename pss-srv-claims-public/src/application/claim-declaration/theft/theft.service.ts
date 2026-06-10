import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { VerifyTheftDto } from './dto/verify.theft.dto';

@Injectable()
export class TheftService extends BaseService<Theft> {
  constructor(
    @InjectRepository(Theft)
    private readonly theftRepository: Repository<Theft>,

    private readonly logger: LoggerService,
  ) {
    super(theftRepository);
  }

  // verify valid theft notification
  async verify({ patent }: VerifyTheftDto) {
    try {
      this.logger.customInfo(`${this.getNamespace()}.findOne`, {
        patent,
      });
      const currentDate = DateTime.now().setZone('America/Santiago');
      const tenDaysAgo = currentDate.minus({ days: 1 }).toFormat('yyyy-MM-dd');
      const existingTheft = await this.theftRepository
        .createQueryBuilder('theft')
        .leftJoinAndSelect('theft.claim', 'claim')
        .where('theft.deviceId = :patent ', { patent })
        .andWhere('claim.id IS NULL')
        .andWhere('theft.createdAt >= :tenDaysAgo', { tenDaysAgo })
        .orderBy('theft.createdAt', 'DESC')
        .getOne();

      if (!existingTheft) {
        throw new NotFoundException(
          `There is no theft notification associated to ${patent} patent`,
        );
      }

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
      const currentDate = DateTime.local().setZone('America/Santiago');
      const tenDaysAgo = currentDate.minus({ days: 1 }).toFormat('yyyy-MM-dd');

      const existingTheft = await this.theftRepository
        .createQueryBuilder('theft')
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
}
