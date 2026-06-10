import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from 'src/domain/legacy-claim-declaration/location/address.entity';
import { Commune } from 'src/domain/legacy-claim-declaration/location/commune.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { CreateAddressDto } from './dto/create.address.dto';

@Injectable()
export class AddressService extends BaseService<Address> {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,

    @InjectRepository(Commune)
    private readonly communeRepository: Repository<Commune>,

    private readonly logger: LoggerService,
  ) {
    super(addressRepository);
  }

  async findAll() {
    return await this.addressRepository.findAndCount();
  }

  async findCommuneByName(communeName: string) {
    const foundCommune = await this.communeRepository.findOne({
      where: { communeName },
    });
    if (!foundCommune) throw new NotFoundException(`The commune doesnt exists`);
    return foundCommune;
  }

  async findOne(id: string) {
    try {
      const foundCommune = await this.communeRepository.findOne({
        where: { id },
      });
      if (!foundCommune)
        throw new NotFoundException(`The commune on address not found`);
      return foundCommune;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.customError(this.getNamespace(), {
        error,
      });
    }
  }

  async create(createAddressDto: CreateAddressDto) {
    try {
      const foundCommune = await this.findOne(createAddressDto.communeId);

      const createdAddress = this.addressRepository.create({
        ...createAddressDto,
        commune: foundCommune,
      });
      return await this.addressRepository.save(createdAddress);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async createWithTransaction(
    createAddressDto: CreateAddressDto,
    queryRunner: QueryRunner,
  ) {
    try {
      const foundCommune = await this.findOne(createAddressDto.communeId);

      const createdAddress = this.addressRepository.create({
        ...createAddressDto,
        commune: foundCommune,
      });
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(Address, createdAddress);
      });
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createWithTransaction ERROR`,
        error,
      );
      throw error;
    }
  }
}
