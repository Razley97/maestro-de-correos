import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { PoliceReport } from '../../../domain/legacy-claim-declaration/police-report.entity';
import { JudicialCourtService } from '../judicial-court/judicial-court.service';
import { CreatePoliceReportDto } from './dto/create.police-report.dto';

@Injectable()
export class PoliceReportService extends BaseService<PoliceReport> {
  constructor(
    @InjectRepository(PoliceReport)
    private readonly policeReportRepository: Repository<PoliceReport>,
    private readonly judicialCourtService: JudicialCourtService,
    private readonly logger: LoggerService,
  ) {
    super(policeReportRepository);
  }

  async findAll() {
    try {
      return this.policeReportRepository.find();
    } catch (error) {
      console.log(error);
    }
  }

  async create({ judicialCourt = null, ...rest }: CreatePoliceReportDto) {
    try {
      return await this.policeReportRepository.save({
        judicialCourt: judicialCourt
          ? await this.judicialCourtService.create(judicialCourt)
          : null,
        ...rest,
      });
    } catch (error) {
      console.log(error);
    }
  }

  async createWithTransaction(
    createPoliceDto: CreatePoliceReportDto,
    queryRunner: QueryRunner,
  ) {
    if (!createPoliceDto) return null;
    const { judicialCourt, ...rest } = createPoliceDto;
    try {
      const createdJudicialCourt = await this.judicialCourtService.create(
        judicialCourt,
      );
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(PoliceReport, {
          judicialCourt: createdJudicialCourt,
          ...rest,
        });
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
