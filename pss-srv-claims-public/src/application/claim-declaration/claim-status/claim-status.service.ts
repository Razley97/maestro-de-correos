import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimStatus } from 'src/domain/claim-declaration/claim/entities/claim-status.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { CreateClaimStatusDto } from './dto/claim-status.dto';

@Injectable()
export class ClaimStatusService extends BaseService<ClaimStatus> {
  constructor(
    @InjectRepository(ClaimStatus)
    private readonly claimRepository: Repository<ClaimStatus>,

    private readonly logger: LoggerService,
  ) {
    super(claimRepository);
  }

  async findAll() {
    const [statuses, count] = await this.claimRepository.findAndCount();
    return {
      statuses,
      count,
    };
  }

  async create(createClaimStatusDto: CreateClaimStatusDto) {
    try {
      return await this.claimRepository.save(createClaimStatusDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      throw error;
    }
  }

  async createWithTransaction(
    createClaimStatusDto: CreateClaimStatusDto,
    queryRunner: QueryRunner,
  ) {
    try {
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(ClaimStatus, createClaimStatusDto);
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
