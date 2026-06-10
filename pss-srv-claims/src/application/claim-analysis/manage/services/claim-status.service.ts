import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimStatus } from 'src/domain/legacy-claim-declaration/claim/entities/claim-status.entity';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { BaseService } from 'src/infraestructure/common/base.service';
import { RolesEnum } from 'src/infraestructure/common/enums/rol-type.enum';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { PutClaimStatusDto } from '../../../legacy-claim-declaration/claim-status/dto/put.status.dto';
import { ClaimBlogService } from '../../blog/claim-blog.service';
import { ClaimMailerService } from '../../mailer/claim-mailer.service';
import { ServiceOrderService } from '../../service-order/service-order.service';
import { CreateClaimStatusDto } from '../dto/claim-status.dto';
import { GetClaimDto } from '../dto/get.claim.dto';

@Injectable()
export class ClaimStatusService extends BaseService<ClaimStatus> {
  constructor(
    @InjectRepository(ClaimStatus)
    private readonly claimStatusRepository: Repository<ClaimStatus>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    private readonly logger: LoggerService,
    private readonly serviceOrderService: ServiceOrderService,
    private readonly claimMailerService: ClaimMailerService,
    private readonly claimBlogService: ClaimBlogService,
  ) {
    super(claimStatusRepository);
  }

  async findAll() {
    const enumValues: string[] = Object.values(ClaimStatusEnum);
    return enumValues;
  }

  async findByClaimId(id: string) {
    const foundElement = await this.claimStatusRepository.findOne({
      where: { claim: { id } },
    });
    if (!foundElement)
      throw new NotFoundException(`The claim status doesnt exists`);
    return foundElement;
  }

  async putStatusByClaimId(
    claimId: string,
    putClaimStatusDto: PutClaimStatusDto,
    { userId, role }: GetClaimDto,
  ) {
    try {
      const { statusName, rejectionReason } = putClaimStatusDto;
      const foundClaim = await this.claimRepository.findOne({
        where: { id: claimId },
        relations: [
          'claimStatus',
          'serviceOrder',
          'documents.documentType',
          'generalManagement',
        ],
      });

      if (
        (foundClaim.claimStatus.name === ClaimStatusEnum.ACCEPTED ||
          foundClaim.claimStatus.name === ClaimStatusEnum.NOT_ACCEPTED ||
          foundClaim.claimStatus.name === ClaimStatusEnum.NULL) &&
        (statusName === ClaimStatusEnum.IN_PROGRESS ||
          statusName === ClaimStatusEnum.JOINED) &&
        role !== RolesEnum.PSS_ADMIN
      ) {
        throw new UnauthorizedException(
          `You do not have permissions to make this status change`,
        );
      }

      if (!foundClaim) throw new NotFoundException(`The claim doesnt exists`);
      this.logger.customInfo('FOUND CLAIM', foundClaim);
      const {
        claimStatus,
        serviceOrder,
        documents,
        generalManagement,
        shortId,
        id,
      } = foundClaim;

      this.bussinesRulesValidateOnChangeStatus(claimStatus, putClaimStatusDto);

      //update first on 365
      const { type, description } =
        await this.serviceOrderService.updateOSstatus(serviceOrder, statusName);

      if (statusName === ClaimStatusEnum.IN_PROGRESS) {
        for (const document of documents) {
          if (document.state && !document.filename && document.required)
            throw new UnprocessableEntityException(
              'To change to this status, all required documents must be uploaded',
            );
        }
      }

      await this.serviceOrderService.update(serviceOrder.id, {
        osType: type,
        osTypeDescription: description,
      });
      await this.claimStatusRepository.update(
        { id: claimStatus.id },
        {
          name: statusName,
          rejectionReason: rejectionReason ? rejectionReason : null,
        },
      );

      if (
        statusName === ClaimStatusEnum.IN_PROGRESS &&
        !generalManagement?.mailSendingDate2
      ) {
        this.logger.customInfo(
          'CHANGE STATUS: IN PROGRESS',
          generalManagement?.mailSendingDate2,
        );
        this.claimMailerService
          .sendPreventive2(id, true)
          .then(() =>
            this.logger.customInfo(
              `${this.getNamespace()}.putStatusByClaimId`,
              { message: `preventivo 2 enviado para siniestro ${shortId}` },
            ),
          )
          .catch((error) =>
            this.logger.customError(
              `${this.getNamespace()}.putStatusByClaimId`,
              {
                message: `Error al enviar preventivo 2 para siniestro ${shortId}`,
                error,
              },
            ),
          );
      }

      if (statusName === ClaimStatusEnum.NOT_ACCEPTED) {
        this.logger.customInfo(
          'CHANGE STATUS: IN NOT_ACCEPTED',
          generalManagement?.mailSendingDate3,
        );
        await this.claimMailerService.sendPreventive3Mail(id, true);
      }

      if (statusName === ClaimStatusEnum.ACCEPTED || statusName === ClaimStatusEnum.EXCEPTIONAL_ACCEPTED) {
        this.logger.customInfo(
          'CHANGE STATUS: IN ACCEPTED',
          generalManagement?.mailSendingDate3,
        );
        this.claimMailerService
          .sendAcceptedClaimMail(id, true)
          .then(() =>
            this.logger.customInfo(
              `${this.getNamespace()}.putStatusByClaimId`,
              { message: `preventivo 3 enviado para siniestro ${shortId}` },
            ),
          )
          .catch((error) =>
            this.logger.customError(
              `${this.getNamespace()}.putStatusByClaimId`,
              {
                message: `Error al enviar preventivo 3 para siniestro ${shortId}`,
                error,
              },
            ),
          );
      }

      if (statusName === ClaimStatusEnum.NULL) {
        this.logger.customInfo('CHANGE STATUS: NULL');
        await this.claimMailerService.sendNullClaimMail(id);
      }

      // save in blog
      let observation = `<b>"CAMBIO DE ESTADO":</b><br/>`;
      observation += `de '${foundClaim.claimStatus.name}' a '${statusName}' `;
      await this.claimBlogService.systemSaveGeneral({
        claimId: foundClaim.id,
        userId,
        observation,
      });

      return { id: claimStatus.id };
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `${this.getNamespace()}.putStatusByClaimId ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async create(createClaimStatusDto: CreateClaimStatusDto) {
    try {
      return await this.claimStatusRepository.save(createClaimStatusDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      throw error;
    }
  }

  async createWithTransaction(
    createClaimStatusDto: CreateClaimStatusDto,
    queryRunner: QueryRunner,
  ) {
    try {
      return await queryRunner.manager.transaction(async (entityManager) => {
        return await entityManager.save(ClaimStatus, createClaimStatusDto);
      });
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createWithTransaction ERROR`,
        error,
      );
      throw error;
    }
  }

  bussinesRulesValidateOnChangeStatus(
    currentStatus: ClaimStatus,
    { statusName, rejectionReason }: PutClaimStatusDto,
  ) {
    if (statusName === ClaimStatusEnum.NOT_ACCEPTED && !rejectionReason)
      throw new BadRequestException('The rejection reason is required');

    if (statusName === ClaimStatusEnum.NULL && !rejectionReason)
      throw new BadRequestException('The rejection reason is required');

    if (
      currentStatus.name === ClaimStatusEnum.JOINED &&
      statusName !== ClaimStatusEnum.IN_PROGRESS &&
      statusName !== ClaimStatusEnum.NULL
    )
      throw new BadRequestException(
        'The change of status can only be [ EN PROCESO - NULO ] for joined claims',
      );

    if (
      currentStatus.name === ClaimStatusEnum.IN_PROGRESS &&
      ![
        ClaimStatusEnum.ACCEPTED,
        ClaimStatusEnum.NOT_ACCEPTED,
        ClaimStatusEnum.NULL,
        ClaimStatusEnum.INTERNAL_LOSS,
        ClaimStatusEnum.EXCEPTIONAL_ACCEPTED,
      ].includes(statusName)
    )
      throw new BadRequestException(
        'The change of status can only be [ ACOGIDO - NO ACOGIDO - NULO - SINIESTRO INTERNO - ACOGIDO EXCEPCIONAL ] for in progress claims',
      );

    if (
      currentStatus.name === ClaimStatusEnum.ACCEPTED &&
      ![ClaimStatusEnum.IN_PROGRESS].includes(statusName)
    )
      throw new BadRequestException(
        'The change of status can only be [ EN PROCESO ] for accepted claims',
      );

    if (
      currentStatus.name === ClaimStatusEnum.NOT_ACCEPTED &&
      ![ClaimStatusEnum.IN_PROGRESS, ClaimStatusEnum.NULL].includes(statusName)
    )
      throw new BadRequestException(
        'The change of status can only be [ EN PROCESO - NULO ] for not accepted claims',
      );

    if (
      currentStatus.name === ClaimStatusEnum.NOT_ACCEPTED &&
      currentStatus.rejectionReason === 'Siniestro no denunciado' &&
      ![ClaimStatusEnum.IN_PROGRESS, ClaimStatusEnum.NULL].includes(statusName)
    )
      throw new BadRequestException(
        'The change of status can only be [ NULO ] for not accepted claims',
      );

    if (
      currentStatus.name === ClaimStatusEnum.NULL &&
      statusName !== ClaimStatusEnum.IN_PROGRESS
    )
      throw new BadRequestException(
        'The change status is only for [ EN PROCESO ]',
      );

    return true;
  }
}
