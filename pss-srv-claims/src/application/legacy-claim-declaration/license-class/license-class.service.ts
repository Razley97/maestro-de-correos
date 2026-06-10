import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LicenseClass } from 'src/domain/legacy-claim-declaration/license-class.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm/repository/Repository';
import { CreateLicenseClassDto } from './dto/create.license-class.dto';

@Injectable()
export class LicenseClassService extends BaseService<LicenseClass> {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(LicenseClass)
    private readonly licenseClassRepository: Repository<LicenseClass>,
  ) {
    super(licenseClassRepository);
  }

  async findOne(id: string) {
    try {
      const foundLicenceClass = await this.licenseClassRepository.findOne({
        where: { id },
      });
      if (!foundLicenceClass)
        throw new NotFoundException(`The licence class on driver notFound`);
      return foundLicenceClass;
    } catch (error) {
      this.logger.customError(this.getNamespace(), {
        error,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async findAll() {
    const [licenseClasses, count] =
      await this.licenseClassRepository.findAndCount({
        select: ['id', 'name'],
      });
    return {
      licenseClasses,
      count,
    };
  }

  async create(createLicenseClassDto: CreateLicenseClassDto) {
    try {
      const createdLicenseClass = this.licenseClassRepository.create(
        createLicenseClassDto,
      );
      return await this.licenseClassRepository.save(createdLicenseClass);
    } catch (error) {
      this.logger.customError(this.getNamespace(), {
        error,
      });
    }
  }
}
