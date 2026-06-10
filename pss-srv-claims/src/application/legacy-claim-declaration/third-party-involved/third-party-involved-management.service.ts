import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { DamageTypeEnum } from 'src/domain/legacy-claim-declaration/third-party-involved/enum/damage-type.enum';
import { ThirdPartyInvolvedInformationService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-involved-information.service';
import { ThirdPartyInvolvedService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-involved.service';
import { ThirdPartyPersonOrPropertyService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-person-or-property.service';
import { ThirdPartyVehicleService } from 'src/domain/legacy-claim-declaration/third-party-involved/services/third-party-vehicle.service';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { startTransactionWithQueryRunner } from 'src/infraestructure/typeorm/helpers/query-runner.helper';
import { DataSource, Repository } from 'typeorm';
import { CreatedThirdPartyDto } from '../../../domain/legacy-claim-declaration/third-party-involved/interfaces/created.third-party.interface';
import { CreateThirdPartyInvolvedManagementDto } from './dto/create.third-party-involved-management.dto';
import { FindOneThirdPartyInvolvedDto } from './dto/find-one.third-party-involved.dto';

@Injectable()
export class ThirdPartyInvolvedManagementService extends BaseService<ThirdPartyInvolved> {
  constructor(
    @InjectRepository(ThirdPartyInvolved)
    private readonly thirdPartyInvolvedRepository: Repository<ThirdPartyInvolved>,
    private readonly logger: LoggerService,
    private readonly thirdPartyInvolvedService: ThirdPartyInvolvedService,
    private readonly thirdPartyInvolvedInformationService: ThirdPartyInvolvedInformationService,
    private readonly thirdPartyVehicleService: ThirdPartyVehicleService,
    private readonly thirdPartyPersonOrPropertyService: ThirdPartyPersonOrPropertyService,
    private readonly dataSource: DataSource,
  ) {
    super(thirdPartyInvolvedRepository);
  }

  async create(
    createThirdPartyInvolvedDto: CreateThirdPartyInvolvedManagementDto,
  ): Promise<CreatedThirdPartyDto> {
    const queryRunner = await startTransactionWithQueryRunner(
      this.dataSource.createQueryRunner(),
    );
    try {
      const createdthirdPartyInvolved =
        await this.thirdPartyInvolvedService.createWithTransaction(
          {
            peopleInjured: createThirdPartyInvolvedDto.peopleInjured,
            propertyInvolved: createThirdPartyInvolvedDto.propertyInvolved,
            thirdPartyInformationAvailable:
              createThirdPartyInvolvedDto.thirdPartyInformationAvailable,
          },
          queryRunner,
        );

      //validations
      if (
        createThirdPartyInvolvedDto.thirdPartyInformationAvailable &&
        createThirdPartyInvolvedDto.thirdPartyInvolvedInformation?.length <= 0
      ) {
        throw new BadRequestException(
          'thirdPartyInvolvedInformation is required when thirdPartyInformationAvailable is true',
        );
      }

      if (createThirdPartyInvolvedDto.thirdPartyInformationAvailable) {
        for (const information of createThirdPartyInvolvedDto.thirdPartyInvolvedInformation) {
          if (information.damageType === DamageTypeEnum.VEHICLE) {
            if (!information) {
              throw new BadRequestException(
                'thirdPartyVehicleInformation is required when damageType is VEHICLE',
              );
            }
          }

          if (information.damageType === DamageTypeEnum.PERSON_OR_PROPERTY) {
            if (!information) {
              throw new BadRequestException(
                'thirdPartyPersonOrPropertyInformation is required when damageType is PERSON_OR_PROPERTY',
              );
            }
          }

          let thirdPartyVehicleInformationId: string | null;
          let thirdPartyPersonOrPropertyInformationId: string | null;
          switch (information.damageType) {
            case DamageTypeEnum.VEHICLE: {
              const createdThirdPartyVehicle =
                await this.thirdPartyVehicleService.createWithTransaction(
                  information.thirdPartyVehicleInformation,
                  queryRunner,
                );
              thirdPartyVehicleInformationId = createdThirdPartyVehicle.id;

              break;
            }

            case DamageTypeEnum.PERSON_OR_PROPERTY: {
              const createdThirdPartyPersonOrProperty =
                await this.thirdPartyPersonOrPropertyService.createWithTransaction(
                  information.thirdPartyPersonOrPropertyInformation,
                  queryRunner,
                );
              thirdPartyPersonOrPropertyInformationId =
                createdThirdPartyPersonOrProperty.id;
              break;
            }
          }

          await this.thirdPartyInvolvedInformationService.createWithTransaction(
            {
              damageType: information.damageType,
              thirdPartyInvolvedId: createdthirdPartyInvolved.id,
              thirdPartyVehicleInformationId,
              thirdPartyPersonOrPropertyInformationId,
            },
            queryRunner,
          );
        }
      }
      await queryRunner.commitTransaction();
      return { id: createdthirdPartyInvolved.id };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new HttpException(
        'Error al crear ThirdPartyInvolved',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(findOneThirdPartyInvolvedDto: FindOneThirdPartyInvolvedDto) {
    try {
      const foundThirdPartyInvolved =
        await this.thirdPartyInvolvedRepository.findOne({
          relations: [
            'thirdPartyInvolvedInformation',
            'thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
            'thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
          ],
          where: findOneThirdPartyInvolvedDto,
        });
      return foundThirdPartyInvolved;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.findOne ERROR`, error);
      throw new HttpException(
        'Error al obtener ThirdPartyInvolved',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAll() {
    return this.thirdPartyInvolvedRepository.find({
      relations: [
        'thirdPartyInvolvedInformation',
        'thirdPartyInvolvedInformation.thirdPartyVehicleInformation',
        'thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformation',
      ],
    });
  }
}
