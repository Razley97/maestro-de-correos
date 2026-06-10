import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimCause } from 'src/domain/legacy-claim-declaration/claim/entities/claim-cause.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Not, Repository } from 'typeorm';
import { CreateClaimCauseDto } from './dto/create-claim-cause.dto';

@Injectable()
export class ClaimCauseService extends BaseService<ClaimCause> {
  constructor(
    @InjectRepository(ClaimCause)
    private readonly claimCauseRepository: Repository<ClaimCause>,

    private readonly logger: LoggerService,
  ) {
    super(claimCauseRepository);
  }

  async findAll() {
    const [causes, count] = await this.claimCauseRepository.findAndCount({
      select: ['id', 'name'],
      where: { name: Not('No aplica') },
    });
    return {
      causes,
      count,
    };
  }

  async findNoApplyCauseByClaimId(id: string) {
    try {
      const foundCause = await this.claimCauseRepository.findOne({
        where: {
          name: 'No aplica',
          claimType: { id },
        },
      });

      if (!foundCause) throw new NotFoundException('The claim type not found');
      return foundCause;
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.findNoApplyCauseByClaimId`,
        {
          error,
        },
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async findOne(id: string) {
    try {
      const foundClaimCause = await this.claimCauseRepository.findOne({
        where: { id },
      });

      if (!foundClaimCause)
        throw new NotFoundException(`The claim cause notFound`);
      return foundClaimCause;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne`, {
        error,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async findByName(name: string) {
    const foundElement = await this.claimCauseRepository.findOne({
      where: { name },
    });
    if (!foundElement)
      throw new NotFoundException(`The claim cause doesnt exists`);
    return foundElement;
  }

  async findByClaimTypeId(id: string) {
    const foundList = await this.claimCauseRepository.find({
      where: { name: Not('No aplica'), claimType: { id } },
    });

    return foundList.map(({ id, name }) => ({ id, name }));
  }

  async create(createClaimCauseDto: CreateClaimCauseDto) {
    try {
      return await this.claimCauseRepository.save(createClaimCauseDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      throw error;
    }
  }
}
