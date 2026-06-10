import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Declarant } from 'src/domain/legacy-claim-declaration/declarant.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { CreateDeclarantDto } from './dto/create.declarant.dto';

@Injectable()
export class DeclarantService extends BaseService<Declarant> {
  constructor(
    @InjectRepository(Declarant)
    private readonly declarantRepository: Repository<Declarant>,

    private readonly logger: LoggerService,
  ) {
    super(declarantRepository);
  }

  async findAll() {
    return await this.declarantRepository.findAndCount();
  }

  async findOne(id: string) {
    try {
      return await this.declarantRepository.findOneBy({ id });
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
    }
  }

  async create(createDeclarantDto: CreateDeclarantDto) {
    try {
      const declarant = this.declarantRepository.create(createDeclarantDto);
      const createdDeclarant = await this.declarantRepository.save(declarant);
      return createdDeclarant;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }

  async createWithTransaction(
    createDeclarantDto: CreateDeclarantDto,
    queryRunner: QueryRunner,
  ) {
    try {
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(Declarant, createDeclarantDto);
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
