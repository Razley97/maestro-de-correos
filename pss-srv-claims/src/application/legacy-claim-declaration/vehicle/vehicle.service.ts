import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Vehicle } from 'src/domain/legacy-claim-declaration/vehicle.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { CreateVehicleDto } from './dto/create.vehicle.dto';

@Injectable()
export class VehicleService extends BaseService<Vehicle> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
  ) {
    super(vehicleRepository);
  }

  async create(createVehicleDto: CreateVehicleDto) {
    try {
      const createdVehicle = this.vehicleRepository.create(createVehicleDto);
      return await this.vehicleRepository.save(createdVehicle);
    } catch (error) {
      this.logger.customError(this.getNamespace(), {
        error,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async createWithTransaction(
    createVehicleDto: CreateVehicleDto,
    queryRunner: QueryRunner,
  ) {
    try {
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(Vehicle, createVehicleDto);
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
