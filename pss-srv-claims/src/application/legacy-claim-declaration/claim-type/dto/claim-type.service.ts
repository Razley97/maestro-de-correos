import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimType } from 'src/domain/legacy-claim-declaration/claim/entities/claim-type.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateClaimTypeDto } from './create.claim-type.dto';

@Injectable()
export class ClaimTypeService extends BaseService<ClaimType> {
  constructor(
    @InjectRepository(ClaimType)
    private readonly claimTypeRepository: Repository<ClaimType>,

    private readonly logger: LoggerService,
  ) {
    super(claimTypeRepository);
  }

  async findAll() {
    const [types, count] = await this.claimTypeRepository.findAndCount({
      select: ['id', 'name', 'code'],
    });
    return {
      types,
      count,
    };
  }

  async findOne(id: string) {
    try {
      const foundClaimType = await this.claimTypeRepository.findOne({
        where: { id },
      });

      if (!foundClaimType)
        throw new NotFoundException(`The claim cause notFound`);
      return foundClaimType;
    } catch (error) {
      this.logger.customError(this.getNamespace(), {
        error,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async findByCode(code: string) {
    const foundElement = await this.claimTypeRepository.findOne({
      where: { code },
    });
    if (!foundElement)
      throw new NotFoundException(`The claim type doesnt exists`);
    return foundElement;
  }

  async create(createClaimCauseDto: CreateClaimTypeDto) {
    try {
      return await this.claimTypeRepository.save(createClaimCauseDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      throw error;
    }
  }
}
