import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Signage } from 'src/domain/legacy-claim-declaration/signage.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateSignageDto } from './dto/create.signage.dto';

@Injectable()
export class SignageService extends BaseService<Signage> {
  constructor(
    @InjectRepository(Signage)
    private readonly signageRepository: Repository<Signage>,

    private readonly logger: LoggerService,
  ) {
    super(signageRepository);
  }

  async findAll() {
    const [signages, count] = await this.signageRepository.findAndCount({
      select: ['id', 'name'],
    });
    return {
      signages,
      count,
    };
  }

  async findByName(name: string) {
    const foundElement = await this.signageRepository.findOne({
      where: { name },
    });
    if (!foundElement) throw new NotFoundException(`The signage doesnt exists`);
    return foundElement;
  }

  async findByIdList(idList: string[]) {
    const foundElements = await this.signageRepository.find();

    const filterElements = foundElements.filter((signage) =>
      idList.includes(signage.id),
    );
    if (!filterElements.length)
      throw new NotFoundException(
        `please check your signage list: [${idList}]`,
      );

    return filterElements;
  }

  async create(createSignageDto: CreateSignageDto) {
    try {
      return await this.signageRepository.save(createSignageDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      throw error;
    }
  }
}
