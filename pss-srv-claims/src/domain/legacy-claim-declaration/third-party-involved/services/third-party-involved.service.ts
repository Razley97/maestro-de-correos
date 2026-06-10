import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { ThirdPartyInvolved } from '../entities/third-party-involved.entity';
import { ICreateThirdPartyInvolved } from '../interfaces/create.third-party-involved.interface';
import { CreatedThirdPartyDto } from '../interfaces/created.third-party.interface';

@Injectable()
export class ThirdPartyInvolvedService extends BaseService<ThirdPartyInvolved> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(ThirdPartyInvolved)
    private readonly thirdPartyInvolvedRepository: Repository<ThirdPartyInvolved>,
  ) {
    super(thirdPartyInvolvedRepository);
  }

  async create(
    createThirdPartyInvolved: ICreateThirdPartyInvolved,
  ): Promise<CreatedThirdPartyDto> {
    try {
      const createdThirdPartyInvolved =
        this.thirdPartyInvolvedRepository.create(createThirdPartyInvolved);
      const { id } = await this.thirdPartyInvolvedRepository.save(
        createdThirdPartyInvolved,
      );
      return { id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create END`, {
        error,
      });
    }
  }

  async createWithTransaction(
    createThirdPartyInvolved: ICreateThirdPartyInvolved,
    queryRunner: QueryRunner,
  ): Promise<CreatedThirdPartyDto> {
    try {
      const { id } = await queryRunner.manager.save(
        ThirdPartyInvolved,
        createThirdPartyInvolved,
      );

      return { id };
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createWithTransaction END`,
        {
          error,
        },
      );
      throw error;
    }
  }
}
