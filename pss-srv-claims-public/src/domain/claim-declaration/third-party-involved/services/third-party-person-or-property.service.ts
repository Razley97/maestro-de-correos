import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { ThirdPartyPersonOrPropertyInformation } from '../entities/third-party-person-or-property-information.entity';
import { ICreateThirdPartyPersonOrPropertyInformation } from '../interfaces/create.third-party-person-or-property.interface';

@Injectable()
export class ThirdPartyPersonOrPropertyService extends BaseService<ThirdPartyPersonOrPropertyInformation> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(ThirdPartyPersonOrPropertyInformation)
    private readonly thirdPartyPersonOrPropertyInformation: Repository<ThirdPartyPersonOrPropertyInformation>,
  ) {
    super(thirdPartyPersonOrPropertyInformation);
  }

  async create(
    createThirdPartyPersonOrPropertyInformation: ICreateThirdPartyPersonOrPropertyInformation,
  ): Promise<any> {
    try {
      const createdThirdPartyInvolved =
        this.thirdPartyPersonOrPropertyInformation.create(
          createThirdPartyPersonOrPropertyInformation,
        );
      const { id } = await this.thirdPartyPersonOrPropertyInformation.save(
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
    createThirdPartyPersonOrPropertyInformation: ICreateThirdPartyPersonOrPropertyInformation,
    queryRunner: QueryRunner,
  ): Promise<any> {
    try {
      const { id } = await queryRunner.manager.save(
        ThirdPartyPersonOrPropertyInformation,
        createThirdPartyPersonOrPropertyInformation,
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
