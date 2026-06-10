import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { ThirdPartyInvolvedInformation } from '../entities/third-party-involved-information.entity';
import { ICreateThirdPartyInvolvedInformation } from '../interfaces/create.third-party-involved-information.interface';
import { CreatedThirdPartyDto } from '../interfaces/created.third-party.interface';

@Injectable()
export class ThirdPartyInvolvedInformationService extends BaseService<ThirdPartyInvolvedInformation> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(ThirdPartyInvolvedInformation)
    private readonly thirdPartyInvolvedInformationRepository: Repository<ThirdPartyInvolvedInformation>,
  ) {
    super(thirdPartyInvolvedInformationRepository);
  }

  async create(
    createThirdPartyInvolvedInformation: ICreateThirdPartyInvolvedInformation,
  ): Promise<CreatedThirdPartyDto> {
    try {
      const createdThirdPartyInvolvedInformation =
        this.thirdPartyInvolvedInformationRepository.create(
          createThirdPartyInvolvedInformation,
        );
      const { id } = await this.thirdPartyInvolvedInformationRepository.save(
        createdThirdPartyInvolvedInformation,
      );
      return { id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create END`, {
        error,
      });
    }
  }

  async createWithTransaction(
    createThirdPartyInvolvedInformation: ICreateThirdPartyInvolvedInformation,
    queryRunner: QueryRunner,
  ): Promise<CreatedThirdPartyDto> {
    try {
      const { id } = await queryRunner.manager.save(
        ThirdPartyInvolvedInformation,
        createThirdPartyInvolvedInformation,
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
