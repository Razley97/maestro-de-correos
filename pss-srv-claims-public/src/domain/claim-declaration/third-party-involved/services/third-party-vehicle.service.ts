import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { ThirdPartyVehicleInformation } from '../entities/third-party-vehicle-information.entity';
import { ICreateThirdPartyVehicleInformation } from '../interfaces/create.third-party-vehicle.interface';
import { CreatedThirdPartyVehicleInformationDto } from '../interfaces/created.third-party-vehicle.interface';

@Injectable()
export class ThirdPartyVehicleService extends BaseService<ThirdPartyVehicleInformation> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(ThirdPartyVehicleInformation)
    private readonly thirdPartyVehicleInformation: Repository<ThirdPartyVehicleInformation>,
  ) {
    super(thirdPartyVehicleInformation);
  }

  async create(
    createThirdPartyVehicleInformation: ICreateThirdPartyVehicleInformation,
  ): Promise<CreatedThirdPartyVehicleInformationDto> {
    try {
      const createdThirdPartyVehicle = this.thirdPartyVehicleInformation.create(
        createThirdPartyVehicleInformation,
      );
      const { id } = await this.thirdPartyVehicleInformation.save(
        createdThirdPartyVehicle,
      );
      return { id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create END`, {
        error,
      });
    }
  }

  async createWithTransaction(
    createThirdPartyVehicleInformation: ICreateThirdPartyVehicleInformation,
    queryRunner: QueryRunner,
  ): Promise<CreatedThirdPartyVehicleInformationDto> {
    try {
      const { id } = await queryRunner.manager.save(
        ThirdPartyVehicleInformation,
        createThirdPartyVehicleInformation,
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
