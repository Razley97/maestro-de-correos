import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JudicialCourt } from 'src/domain/legacy-claim-declaration/judicial-court.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateJudicialCourtDto } from './dto/create.judicial-court.dto';

@Injectable()
export class JudicialCourtService extends BaseService<JudicialCourt> {
  constructor(
    @InjectRepository(JudicialCourt)
    private readonly judicialCourtRepository: Repository<JudicialCourt>,

    private readonly logger: LoggerService,
  ) {
    super(judicialCourtRepository);
  }

  async findAll() {
    const [judicialCourt, count] =
      await this.judicialCourtRepository.findAndCount();
    return {
      judicialCourt,
      count,
    };
  }

  async findOne(id: string) {
    try {
      const judicialCourt = await this.judicialCourtRepository.findOneBy({
        id,
      });
      return judicialCourt;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
    }
  }

  async create(createJudicialCourtDto: CreateJudicialCourtDto) {
    try {
      const judicialCourt = this.judicialCourtRepository.create({
        ...createJudicialCourtDto,
      });
      const createdJudicialCourt = await this.judicialCourtRepository.save(
        judicialCourt,
      );
      return createdJudicialCourt;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }
}
