import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Driver } from 'src/domain/legacy-claim-declaration/driver.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm/repository/Repository';
import { LicenseClassService } from '../license-class/license-class.service';
import { LicenseTypeService } from '../license-type/license-type.service';
import { CreateDriverDto } from './dto/create.driver.dto';
import { CreatedDriverDto } from './dto/created.driver.dto';
import { FindOneDriverDto } from './dto/find-one.driver.dto';

@Injectable()
export class DriverService extends BaseService<Driver> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,

    private readonly licenseClassService: LicenseClassService,
    private readonly licenseTypeService: LicenseTypeService,
  ) {
    super(driverRepository);
  }

  async findOne({ id }: FindOneDriverDto) {
    try {
      const foundDriver = await this.driverRepository.findOne({
        relations: ['licenseType', 'licenseClass'],
        where: { id },
      });

      if (!foundDriver)
        throw new NotFoundException(`The driver id ${id} not found`);

      return foundDriver;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
    }
  }

  async create(createDriverDto: CreateDriverDto): Promise<CreatedDriverDto> {
    try {
      const foundLicenseClass = await this.licenseClassService.findOne(
        createDriverDto.licenseClassId,
      );

      const foundLicenseType = await this.licenseTypeService.findOne(
        createDriverDto.licenseTypeId,
      );

      const createdDriver = this.driverRepository.create({
        ...createDriverDto,
        licenseClass: foundLicenseClass,
        licenseType: foundLicenseType,
      });

      const { id } = await this.driverRepository.save(createdDriver);
      return { id };
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createDriverDto ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }
}
