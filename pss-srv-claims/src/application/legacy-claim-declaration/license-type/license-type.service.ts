import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LicenseType } from 'src/domain/legacy-claim-declaration/license-type.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm/repository/Repository';
import { CreateLicenseTypeDto } from './dto/create.license-type.dto';

@Injectable()
export class LicenseTypeService extends BaseService<LicenseType> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(LicenseType)
    private readonly licenseTypeRepository: Repository<LicenseType>,
  ) {
    super(licenseTypeRepository);
  }

  async findOne(id: string) {
    try {
      const foundLicenceClass = await this.licenseTypeRepository.findOne({
        where: { id },
      });

      if (!foundLicenceClass)
        throw new NotFoundException(`The licence type notFound`);
      return foundLicenceClass;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.customError(this.getNamespace(), {
        error,
      });
    }
  }

  async findAll() {
    const [licenseTypes, count] = await this.licenseTypeRepository.findAndCount(
      {
        select: ['id', 'name'],
      },
    );
    return {
      licenseTypes,
      count,
    };
  }

  async create(createLicenseTypeDto: CreateLicenseTypeDto) {
    try {
      const createdLicenseType =
        this.licenseTypeRepository.create(createLicenseTypeDto);
      return await this.licenseTypeRepository.save(createdLicenseType);
    } catch (error) {
      this.logger.customError(this.getNamespace(), {
        error,
      });
    }
  }
}
