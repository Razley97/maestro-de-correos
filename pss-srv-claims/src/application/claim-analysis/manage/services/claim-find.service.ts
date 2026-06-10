import {
    HttpException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { RolesEnum } from 'src/infraestructure/common/enums/rol-type.enum';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { GetClaimDto } from '../dto/get.claim.dto';

@Injectable()
export class ClaimFindService extends BaseService<Claim> {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    private readonly logger: LoggerService,
  ) {
    super(claimRepository);
  }

  async findOneWithAllProps(id: string) {
    try {
      const queryBuilder = this.claimRepository
        .createQueryBuilder('claim')
        .leftJoinAndSelect('claim.claimCause', 'claimCause')
        .leftJoinAndSelect('claimCause.claimType', 'claimType')
        .leftJoinAndSelect('claim.declarant', 'declarant')
        .leftJoinAndSelect('claim.driver', 'driver')
        .leftJoinAndSelect('driver.licenseClass', 'licenseClass')
        .leftJoinAndSelect('driver.licenseType', 'licenseType')
        .leftJoinAndSelect('claim.vehicle', 'vehicle')
        .leftJoinAndSelect('claim.signages', 'signages')
        .leftJoinAndSelect('claim.policeReport', 'policeReport')
        .leftJoinAndSelect('policeReport.judicialCourt', 'judicialCourt')
        .leftJoinAndSelect('claim.address', 'address')
        .leftJoinAndSelect('address.commune', 'commune')
        .leftJoinAndSelect('commune.region', 'region')
        .leftJoinAndSelect('claim.claimStatus', 'claimStatus')
        .leftJoinAndSelect('claim.thirdPartyInvolved', 'thirdPartyInvolved')
        .leftJoinAndSelect(
          'thirdPartyInvolved.thirdPartyInvolvedInformation',
          'thirdPartyInvolvedInformation',
        )
        .leftJoinAndSelect(
          'thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
          'thirdPartyVehicleInformation',
        )
        .leftJoinAndSelect(
          'thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          'thirdPartyPersonOrPropertyInformation',
        )
        .leftJoinAndSelect('claim.documents', 'documents')
        .leftJoinAndSelect('documents.documentType', 'documentType')
        .leftJoinAndSelect('claim.serviceOrder', 'serviceOrder')
        .leftJoinAndSelect('claim.totalLossAnalysis', 'totalLossAnalysis')
        .leftJoinAndSelect('claim.generalManagement', 'generalManagement')
        .where('claim.id = :id', { id });

      const foundClaim = await queryBuilder.getOne();

      if (!foundClaim) {
        throw new NotFoundException('The Claim id does not exist');
      }

      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      handleDBExceptions(error);
    }
  }

  async findOne(id: string) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { id },
        relations: [
          'claimCause',
          'declarant',
          'driver.licenseClass',
          'driver.licenseType',
          'vehicle',
          'signages',
          'policeReport.judicialCourt',
          'address.commune.region',
          'claimStatus',
          'thirdPartyInvolved',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          'serviceOrder',
          'totalLossAnalysis',
          'generalManagement',
          'documents.documentType',
          'theft',
        ],
      });
      if (!foundClaim)
        throw new NotFoundException('The Claim id doesnt exists');
      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async findOneByShortId(shortId: string) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { shortId },
        relations: [
          'claimCause',
          'declarant',
          'driver.licenseClass',
          'driver.licenseType',
          'vehicle',
          'signages',
          'policeReport.judicialCourt',
          'address.commune.region',
          'claimStatus',
          'thirdPartyInvolved',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
          'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          'serviceOrder',
          'totalLossAnalysis',
          'generalManagement',
          'documents.documentType',
        ],
      });
      if (!foundClaim)
        throw new NotFoundException('The Claim id doesnt exists');
      return foundClaim;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async isValidPermissionToManageClaim({ id, role, userId }: GetClaimDto) {
    try {
      if (role === RolesEnum.PSS_ADMIN) {
        return await this.claimRepository.findOne({ where: { id } });
      }

      const queryBuilder = this.claimRepository.createQueryBuilder('claim');
      const foundClaim = await queryBuilder
        .innerJoin('claim.user', 'user')
        .where('claim.id = :id', { id })
        .andWhere('user.id = :userId', { userId })
        .getOne();

      if (!foundClaim) {
        throw new UnauthorizedException(
          'The user does not have the necessary role to perform this action',
        );
      }

      return foundClaim;
    } catch (error) {
      console.error('Error finding claim with role validation:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Unexpected error occurred');
    }
  }
}
