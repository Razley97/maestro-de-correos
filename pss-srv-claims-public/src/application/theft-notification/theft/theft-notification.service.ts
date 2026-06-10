import { ConflictException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { Repository } from 'typeorm';
import { LoggerService } from '../../../infraestructure/logger/logger.service';
import { CreateTheftNotificationDto } from '../dto/create.theft.dto';
import { TheftNotificationMailerService } from '../mailer/theft-notification-mailer.service';

@Injectable()
export class TheftNotificationService extends BaseService<Theft> {
  constructor(
    @InjectRepository(Theft)
    private readonly theftRepository: Repository<Theft>,
    private readonly theftNotificationMailerService: TheftNotificationMailerService,
    private readonly loggerService: LoggerService,
    private readonly _365ApiService: _365ApiService,
  ) {
    super(theftRepository);
  }

  create(createTheftNotificationDto: CreateTheftNotificationDto) {
    return this.theftRepository.create(createTheftNotificationDto);
  }

  async save(createTheftNotificationDto: CreateTheftNotificationDto) {
    try {
      const {
        Email_Supervisor,
        Nombre_Supervisor,
        Nombre_Cliente,
        RUT_Cliente,
      } = await this._365ApiService.getPrivateDataByDeviceId(
        createTheftNotificationDto.deviceId,
      );

      const validation = await this.validateExistingTheftNotification(
        createTheftNotificationDto.deviceId,
      );
      if (!validation)
        throw new ConflictException(
          'Currently, there is already a theft notification associated with this device ID. Please note that only 3 notifications per day are allowed.',
        );

      const createdTheft = this.theftRepository.create({
        ...createTheftNotificationDto,
        customerIdentityNumber: RUT_Cliente,
        customerName: Nombre_Cliente,
        contractSupervisorEmail: Email_Supervisor,
        contractSupervisor: Nombre_Supervisor,
      });

      const savedTheft = await this.theftRepository.save(createdTheft);

      const { shortId } = this.assignShortIDToTheft(savedTheft);

      savedTheft.shortId = shortId;
      const updatedTheft = await this.theftRepository.save(savedTheft);

      await this.theftNotificationMailerService.sendTheftNotificationMail(
        updatedTheft.id,
      );

      return {
        id: updatedTheft.shortId,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.loggerService.customInfo(`${this.getNamespace()}.save`, error);
    }
  }

  async validateExistingTheftNotification(deviceId: string): Promise<boolean> {
    try {
      const currentDate = DateTime.now()
        .setZone('America/Santiago')
        .toFormat('yyyy-MM-dd');
      const foundThefts = await this.theftRepository
        .createQueryBuilder('theft')
        .leftJoinAndSelect('theft.claim', 'claim')
        .addSelect('theft.createdAt')
        .where('theft.deviceId = :deviceId', { deviceId })
        .andWhere('DATE(theft.createdAt) = :currentDate', { currentDate })
        .getMany();

      return foundThefts?.length < 3;
    } catch (error) {
      this.loggerService.customInfo(
        `${this.getNamespace()}.validateExistingTheftNotification`,
        error,
      );
    }
  }

  async findByDeviceId(deviceId: string) {
    try {
      const foundTheft = await this.theftRepository
        .createQueryBuilder('theft')
        .leftJoinAndSelect('theft.claim', 'claim')
        .where('theft.deviceId = :deviceId', { deviceId })
        .andWhere('claim.shortId IS NULL')
        .getOne();

      return foundTheft ? foundTheft : null;
    } catch (error) {
      this.loggerService.customInfo(
        `${this.getNamespace()}.findByDeviceId`,
        error,
      );
    }
  }

  async findById(id: string) {
    return await this.theftRepository
      .createQueryBuilder('theft')
      .leftJoinAndSelect('theft.claim', 'claim')
      .leftJoinAndSelect('claim.declarant', 'declarant')
      .leftJoinAndSelect('claim.serviceOrder', 'serviceOrder')
      .where('theft.id = :id', { id })
      .getOne();
  }

  private assignShortIDToTheft({ id }: Theft) {
    try {
      const shortId = `${id.substring(0, 4)}${id.slice(-4)}`.toUpperCase();
      return { shortId };
    } catch (error) {
      throw error;
    }
  }
}
