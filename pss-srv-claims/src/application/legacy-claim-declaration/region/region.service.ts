import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Region } from 'src/domain/legacy-claim-declaration/location/region.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateRegionDto } from './dto/create.region.dto';

@Injectable()
export class RegionService extends BaseService<Region> {
  constructor(
    @InjectRepository(Region)
    private readonly regionRepository: Repository<Region>,

    private readonly logger: LoggerService,
  ) {
    super(regionRepository);
  }

  async findAll() {
    const [regions, count] = await this.regionRepository.findAndCount({
      select: ['id', 'regionName'],
    });
    return {
      regions,
      count,
    };
  }

  async findById(id: string) {
    try {
      const foundRegion = await this.regionRepository.findOneBy({ id });
      if (foundRegion)
        throw new NotFoundException(`The region id ${id} doesnt exists`);

      return foundRegion;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findById ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async create(createRegionDto: CreateRegionDto) {
    try {
      const createdRegion = this.regionRepository.create(createRegionDto);
      return await this.regionRepository.save(createdRegion);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }
}
