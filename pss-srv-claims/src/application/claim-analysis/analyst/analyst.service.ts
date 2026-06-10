import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserService } from 'src/application/user/user.service';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { ClaimBlogService } from '../blog/claim-blog.service';
import { PutClaimAnalystDto } from './dto/put.claim-analyst.dto';

@Injectable()
export class AnalystService extends BaseService<Claim> {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    private readonly userService: UserService,
    private readonly claimBlogService: ClaimBlogService,
    private readonly loggerService: LoggerService,
  ) {
    super(claimRepository);
  }

  async getAnalystSelectorList() {
    try {
      const { items } = await this.userService.findByClaimsAnalystRole();

      return items.map(({ id, fullname }) => ({
        id,
        fullname,
      }));
    } catch (error) {
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async reassignAnalystOnClaim(
    { analystId, claimId }: PutClaimAnalystDto,
    userId: string,
  ) {
    let previousUser = null;
    try {
      this.loggerService.customInfo('reassignAnalystOnClaim userId', {
        analystId,
      });
      const foundUser = await this.userService.findOneOnAMService(analystId);
      const foundClaim = await this.claimRepository.findOne({
        where: { id: claimId },
        relations: ['user'],
      });

      if (!foundClaim) throw new NotFoundException('The claim id doesnt exist');

      // Get previous user
      if (foundClaim.user) {
        previousUser = await this.userService.findOneOnAMService(
          foundClaim?.user?.id,
        );
      }

      this.loggerService.customInfo(
        'reassignAnalystOnClaim AM USER',
        foundUser,
      );

      foundClaim.user = foundUser;
      await this.claimRepository.save(foundClaim);

      // Save in blog when a document is an aditional document
      let observation = `<b>REASIGNAR ANALISTA:</b><br/>`;
      observation += `de '${previousUser?.fullname || 'vacío'}' a '${
        foundUser?.fullname
      }'`;
      await this.claimBlogService.systemSaveGeneral({
        claimId,
        userId,
        observation,
      });

      return { id: foundUser.id };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }
}
