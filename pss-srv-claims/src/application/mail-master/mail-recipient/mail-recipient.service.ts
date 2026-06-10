import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MailRecipient } from 'src/domain/mail-master/entities/mail-recipient.entity';
import { NotificationType } from 'src/domain/mail-master/entities/notification-type.entity';
import { RecipientType } from 'src/domain/mail-master/entities/recipient-type.entity';
import { In, Repository } from 'typeorm';
import { CreateMailRecipientDto } from './dto/create.mail-recipient.dto';
import { MailRecipientPaginationDto } from './dto/mail-recipient.pagination.dto';
import { UpdateMailRecipientDto } from './dto/update.mail-recipient.dto';

@Injectable()
export class MailRecipientService {
  constructor(
    @InjectRepository(MailRecipient)
    private readonly mailRecipientRepository: Repository<MailRecipient>,
    @InjectRepository(RecipientType)
    private readonly recipientTypeRepository: Repository<RecipientType>,
    @InjectRepository(NotificationType)
    private readonly notificationTypeRepository: Repository<NotificationType>,
  ) {}

  async create(dto: CreateMailRecipientDto) {
    const recipientType = await this.recipientTypeRepository.findOne({
      where: { id: dto.recipientTypeId },
    });
    if (!recipientType) {
      throw new BadRequestException('Invalid recipientTypeId');
    }

    const notificationTypes = await this.notificationTypeRepository.find({
      where: { id: In(dto.notificationTypeIds) },
    });
    if (notificationTypes.length !== dto.notificationTypeIds.length) {
      throw new BadRequestException('One or more notificationTypeIds are invalid');
    }

    const recipient = this.mailRecipientRepository.create({
      fullName: dto.fullName,
      email: dto.email,
      phoneNumber: dto.phoneNumber,
      recipientType,
      notificationTypes,
    });

    return this.mailRecipientRepository.save(recipient);
  }

  async findAll(dto: MailRecipientPaginationDto) {
    const limit = dto.limit || 10;
    const page = dto.page || 1;

    const qb = this.mailRecipientRepository
      .createQueryBuilder('recipient')
      .leftJoinAndSelect('recipient.recipientType', 'recipientType')
      .leftJoinAndSelect('recipient.notificationTypes', 'notificationType')
      .where('recipient.isDeleted = :isDeleted', { isDeleted: false });

    if (dto.keyword) {
      const escaped = dto.keyword.toLowerCase().replace(/[%_\\]/g, '\\$&');
      qb.andWhere(
        '(LOWER(recipient.fullName) LIKE :keyword OR LOWER(recipient.email) LIKE :keyword)',
        { keyword: `%${escaped}%` },
      );
    }

    if (dto.recipientTypeId) {
      qb.andWhere('recipient.recipientType = :recipientTypeId', {
        recipientTypeId: dto.recipientTypeId,
      });
    }

    if (dto.notificationTypeId) {
      qb.andWhere('notificationType.id = :notificationTypeId', {
        notificationTypeId: dto.notificationTypeId,
      });
    }

    if (dto.isActive !== undefined) {
      qb.andWhere('recipient.isActive = :isActive', {
        isActive: dto.isActive,
      });
    }

    const ALLOWED_ORDER_COLUMNS = ['createdAt', 'fullName', 'email', 'isActive'];
    const orderByProperty = ALLOWED_ORDER_COLUMNS.includes(dto.orderByProperty)
      ? dto.orderByProperty
      : 'createdAt';
    const orderBy = dto.orderBy === 'ASC' ? 'ASC' : 'DESC';
    qb.orderBy(`recipient.${orderByProperty}`, orderBy);

    qb.take(limit).skip((page - 1) * limit);

    const [recipients, count] = await qb.getManyAndCount();

    return { recipients, count };
  }

  async findOne(id: string) {
    const recipient = await this.mailRecipientRepository.findOne({
      where: { id, isDeleted: false },
      relations: ['recipientType', 'notificationTypes'],
    });
    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }
    return recipient;
  }

  async update(id: string, dto: UpdateMailRecipientDto) {
    const recipient = await this.findOne(id);

    if (dto.recipientTypeId) {
      const recipientType = await this.recipientTypeRepository.findOne({
        where: { id: dto.recipientTypeId },
      });
      if (!recipientType) {
        throw new BadRequestException('Invalid recipientTypeId');
      }
      recipient.recipientType = recipientType;
    }

    if (dto.notificationTypeIds) {
      const notificationTypes = await this.notificationTypeRepository.find({
        where: { id: In(dto.notificationTypeIds) },
      });
      if (notificationTypes.length !== dto.notificationTypeIds.length) {
        throw new BadRequestException('One or more notificationTypeIds are invalid');
      }
      recipient.notificationTypes = notificationTypes;
    }

    if (dto.fullName !== undefined) recipient.fullName = dto.fullName;
    if (dto.email !== undefined) recipient.email = dto.email;
    if (dto.phoneNumber !== undefined) recipient.phoneNumber = dto.phoneNumber;
    if (dto.isActive !== undefined) recipient.isActive = dto.isActive;

    return this.mailRecipientRepository.save(recipient);
  }

  async remove(id: string) {
    const recipient = await this.findOne(id);
    recipient.isDeleted = true;
    recipient.isActive = false;
    return this.mailRecipientRepository.save(recipient);
  }

  async findAllRecipientTypes() {
    return this.recipientTypeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findAllNotificationTypes() {
    return this.notificationTypeRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }
}
