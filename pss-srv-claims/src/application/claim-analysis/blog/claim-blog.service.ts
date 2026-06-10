import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserService } from 'src/application/user/user.service';
import { Blog } from 'src/domain/claim-analysis/entities/blog.entity';
import { OrderByEnum } from 'src/infraestructure/common/base.pagination.dto';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Brackets, Repository } from 'typeorm';
import { ClaimFindService } from '../manage/services/claim-find.service';
import { BodyBlogDto } from './dto/body.blog.dto';
import { CreateBlogDto } from './dto/create.blog.dto';
import { BlogPaginationDto } from './dto/pagination.blog.dto';

@Injectable()
export class ClaimBlogService extends BaseService<Blog> {
  constructor(
    @InjectRepository(Blog)
    private readonly blogsRepository: Repository<Blog>,

    private readonly logger: LoggerService,
    private readonly claimFindService: ClaimFindService,
    private readonly userService: UserService,
  ) {
    super(blogsRepository);
  }

  async findAllByClaim(
    { page = 1, limit = 7, keyword }: BlogPaginationDto,
    claimId: string,
  ) {
    try {
      const queryBuilder = this.blogsRepository.createQueryBuilder('blog');

      if (keyword) {
        queryBuilder.andWhere(
          new Brackets((qb) => {
            qb.where('(blog.observation ILIKE :keyword)', {
              keyword: `%${keyword}%`,
            });
            qb.orWhere('blog.username ILIKE :customerName', {
              customerName: `%${keyword}%`,
            });
          }),
        );
      }

      queryBuilder.andWhere('blog.claim.id = :claimId', { claimId });

      const [blogs, count] = await queryBuilder
        .take(limit)
        .skip((page - 1) * limit)
        .orderBy('blog.createdAt', OrderByEnum.DESC)
        .getManyAndCount();

      return {
        blogs,
        count,
      };
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.findAllByClaim ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  private async createBlog({ claimId, ...createBlogDto }: CreateBlogDto) {
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);
      return this.blogsRepository.create({
        ...createBlogDto,
        claim: foundClaim,
      });
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.createBlog ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async save({ userId, role, ...createBlogDto }: BodyBlogDto) {
    try {
      const foundUser = await this.userService.findOneOnAMService(userId);

      await this.claimFindService.isValidPermissionToManageClaim({
        id: createBlogDto.claimId,
        role,
        userId,
      });

      const { id } = await this.blogsRepository.save(
        await this.createBlog({
          ...createBlogDto,
          username: foundUser.fullname,
        }),
      );

      return { id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.save ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async systemSave(createBlogDto: BodyBlogDto) {
    try {
      const { id } = await this.blogsRepository.save(
        await this.createBlog({
          ...createBlogDto,
          username: 'system',
        }),
      );

      return { id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.save ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async systemSaveGeneral({ claimId, observation, userId }: BodyBlogDto) {
    try {
      const foundUser = await this.userService.findOneOnAMService(userId);
      const genereatedObservation = `<b>${foundUser.fullname} modificó</b><br/>${observation}`;
      const { id } = await this.systemSave({
        claimId,
        observation: genereatedObservation,
        userId,
      });

      return { id };
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.systemSaveGeneral ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }
}
