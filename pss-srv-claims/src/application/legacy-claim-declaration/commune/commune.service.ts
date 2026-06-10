import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Commune } from 'src/domain/legacy-claim-declaration/location/commune.entity';
import { Region } from 'src/domain/legacy-claim-declaration/location/region.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateCommuneDto } from './dto/create.commune.dto';

@Injectable()
export class CommuneService extends BaseService<Commune> {
  constructor(
    @InjectRepository(Commune)
    private readonly communeRepository: Repository<Commune>,

    private readonly logger: LoggerService,
  ) {
    super(communeRepository);
  }

  async findAll() {
    const [communes, count] = await this.communeRepository.findAndCount();
    return {
      communes,
      count,
    };
  }

  async findAllByRegionID(id: string) {
    try {
      const [communes, count] = await this.communeRepository.findAndCount({
        where: { region: { id } },
        select: ['id', 'communeName'],
      });
      return {
        communes,
        count,
      };
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.findAllByRegionID ERROR`,
        error,
      );
    }
  }

  async create(createCommuneDto: CreateCommuneDto, region: Region) {
    try {
      const commune = this.communeRepository.create({
        ...createCommuneDto,
        region,
      });
      const createdCommune = await this.communeRepository.save(commune);
      return createdCommune;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }
}
