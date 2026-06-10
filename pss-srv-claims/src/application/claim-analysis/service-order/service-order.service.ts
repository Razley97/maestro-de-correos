import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { format } from 'rut.js';
import { CacheService } from 'src/application/cache/cache.service';
import { ServiceOrder } from 'src/domain/claim-analysis/entities/service-order.entity';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { User } from 'src/domain/user/user.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { ClaimBlogService } from '../blog/claim-blog.service';
import { ClaimWarrantyEnum } from '../dashboard/enums/claim-analysis.enum';
import { CreateServiceOrderDto } from '../manage/dto/create-claim/create.service-order.dto';
import { PutClaimDto } from '../manage/dto/put-claim/put.claim.dto';
import { Create365OrderListDto } from './dto/create.365order.dto';
import { CreateOsParams } from './dto/create.service-order-query.dto';
import { Get365OrderListDto } from './dto/get.365order-list.dto';
import { PutServiceOrderDto } from './dto/put.service-order.dto';
import { OSDescriptionsEnum, OSTypesEnum } from './enums/OS365.enum';
import { OS635 } from './interfaces/365-OS.interface';

@Injectable()
export class ServiceOrderService extends BaseService<ServiceOrder> {
  constructor(
    @InjectRepository(ServiceOrder)
    private readonly serviceOrderRepository: Repository<ServiceOrder>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly _365APIService: _365ApiService,
    private readonly logger: LoggerService,
    private readonly claimBlogService: ClaimBlogService,
    private readonly cacheService: CacheService,
  ) {
    super(serviceOrderRepository);
  }

  async update(id: string, { osType, osTypeDescription }: PutServiceOrderDto) {
    try {
      await this.serviceOrderRepository.update(
        { id },
        {
          osType,
          osTypeDescription,
        },
      );
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.update`, {
        error,
      });
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  create(createServiceOrderDto: CreateServiceOrderDto) {
    const createdServiceOrder = this.serviceOrderRepository.create(
      createServiceOrderDto,
    );
    return createdServiceOrder;
  }

  async save(createServiceOrderDto: CreateServiceOrderDto) {
    try {
      return await this.serviceOrderRepository.save(createServiceOrderDto);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.save`, {
        error,
      });
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async findByDeviceId({ deviceId }: Get365OrderListDto) {
    try {
      const data = await this._365APIService.getOSByDeviceId(deviceId);
      return this.mapOSResult(data);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.createOrderByDeviceId`, {
        error,
      });
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async createOS(
    create365OrderListDto: Create365OrderListDto,
    { userId }: CreateOsParams,
  ) {
    try {
      const { claimId, userPersonalNumber, deviceId, customerIdentityNumber } =
        create365OrderListDto;
      const cacheKey = `data:${deviceId}${customerIdentityNumber}${userPersonalNumber}`;
      const cachedData = await this.cacheService.get(cacheKey);

      // Verifica si la caché contiene un status 100 o 201
      if (cachedData) {
        if (cachedData.status === 100) {
          return cachedData; // Devuelve la respuesta que indica que está en proceso
        } else if (cachedData.status === 201) {
          await this.cacheService.del(cacheKey); // Actualiza la caché con la respuesta final
          return cachedData; // Devuelve la respuesta ya procesada
        }
      }

      // Si no hay caché o está en un estado no válido, actualiza a estado "procesando"
      await this.cacheService.set(
        cacheKey,
        { status: 100, os: null, message: 'Processing...' },
        60000,
      );

      const foundClaim = await this.claimRepository.findOne({
        where: { id: claimId },
        relations: ['claimStatus'],
      });

      const formatRut = format(userPersonalNumber, { dots: false });
      const osCreatePayload = {
        ...create365OrderListDto,
        userPersonalNumber: formatRut,
      };

      this.logger.customInfo(
        `${this.getNamespace()}.createOS`,
        osCreatePayload,
      );

      // Llama al servicio externo
      const response = await this._365APIService.createOS(osCreatePayload);

      if (response?.status === 201) {
        if (foundClaim) {
          let observation = `<b>"ORDEN DE SERVICIO": </b><br/>`;
          observation += `creando '${response?.os}'`;
          await this.claimBlogService.systemSaveGeneral({
            claimId: foundClaim?.id,
            userId,
            observation,
          });
        }
      }

      return response;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.createOS`, {
        error,
      });
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async updateOSstatus(
    serviceOrder: CreateServiceOrderDto,
    newStatus: ClaimStatusEnum,
  ) {
    try {
      const { osId, claimWarranty, damageDetails, insuranceCompanyClaimId } =
        serviceOrder;
      const { type, description } = this.mapOSTypeByClaimStatus(newStatus);
      await this._365APIService.updateStatusOs({
        OrdenDeServicio: osId,
        TypeId: type,
        TipoOrdenServicio: description,
        identificador: 2,
        grupoReclamacionGarantia: claimWarranty,
        comentario2: damageDetails,
        ubicacion: insuranceCompanyClaimId,
      });

      return {
        osId,
        type,
        description,
      };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.updateOSstatus`, {
        error,
      });
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async updateOSbyPutClaim(
    { serviceOrder }: PutClaimDto,
    currentStatus: ClaimStatusEnum,
  ) {
    const { osId, claimWarranty, damageDetails, insuranceCompanyClaimId } =
      serviceOrder;
    const { type, description } = this.mapOSTypeByClaimStatus(currentStatus);

    await this._365APIService.updateOS({
      OrdenDeServicio: osId,
      TypeId: type,
      TipoOrdenServicio: description,
      identificador: 2,
      grupoReclamacionGarantia: claimWarranty,
      comentario1: damageDetails,
      ubicacion: insuranceCompanyClaimId,
    });
  }

  async updateOSbyPostClaim({ serviceOrder }: PutClaimDto) {
    const { osId, claimWarranty, damageDetails, insuranceCompanyClaimId } =
      serviceOrder;
    await this._365APIService.updateOS({
      OrdenDeServicio: osId,
      identificador: 1,
      grupoReclamacionGarantia: claimWarranty || '',
      // comentario1: OSDescriptionsEnum.NO_DENUNCI,
      comentario2: damageDetails,
      ubicacion: insuranceCompanyClaimId,
    });
  }

  generateRandomOS(length: number) {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return `OS-${Math.floor(Math.random() * (max - min + 1)) + min}`;
  }

  getClaimWarrantyList() {
    const enumValues: string[] = Object.values(ClaimWarrantyEnum);
    return enumValues;
  }

  private mapOSResult(osList: OS635[]) {
    return osList.map((os) => ({
      osId: os.Orden_Servicio,
      prime: os.Prima_Anual,
      deductible: os.Deducible,
      osGroup: os.Grupo_OS,
      claimWarranty: os.Reclamacion_Garantia,
      customerIdentityNumber: os.RUT_Cliente,
      insuranceCompanyClaimId: os.Numero_Siniestro,
      damageDetails: os.Detalle_Daño,
      deviceId: os.Patente_Vehiculo,
      customerName: os.Nombre_Cliente,
      customerEmail: os.Email_Cliente_SMS,
      hasGps:
        os.Tiene_GPS.toLocaleLowerCase() === 'no' ||
        os.Tiene_GPS.trim() === '' ||
        !os.Tiene_GPS
          ? false
          : true,
      osStatus: os.Estado_OS,
      contractSupervisor: os.Nombre_Supervisor,
      typeId: os.TypeId,
    }));
  }

  private mapOSTypeByClaimStatus(claimStatus: ClaimStatusEnum) {
    let osStatus: { type: OSTypesEnum; description: OSDescriptionsEnum };
    switch (claimStatus) {
      case ClaimStatusEnum.JOINED:
        osStatus = {
          type: OSTypesEnum.SEG_PENDIE,
          description: OSDescriptionsEnum.SEG_PENDIE,
        };
        break;
      case ClaimStatusEnum.IN_PROGRESS:
        osStatus = {
          type: OSTypesEnum.SEG_PENDIE,
          description: OSDescriptionsEnum.SEG_PENDIE,
        };
        break;
      case ClaimStatusEnum.ACCEPTED:
        osStatus = {
          type: OSTypesEnum.ACOGIDO,
          description: OSDescriptionsEnum.ACOGIDO,
        };
        break;
      case ClaimStatusEnum.NOT_ACCEPTED:
        osStatus = {
          type: OSTypesEnum.NO_ACOGIDO,
          description: OSDescriptionsEnum.NO_ACOGIDO,
        };
        break;
      case ClaimStatusEnum.NULL:
        osStatus = {
          type: OSTypesEnum.NULO,
          description: OSDescriptionsEnum.NULO,
        };
        break;
      case ClaimStatusEnum.INTERNAL_LOSS:
        osStatus = {
          type: OSTypesEnum.SIN_INTERN,
          description: OSDescriptionsEnum.SIN_INTERN,
        };
        break;
      default:
        osStatus = {
          type: OSTypesEnum.SEG_PENDIE,
          description: OSDescriptionsEnum.SEG_PENDIE,
        };
        break;
    }
    return osStatus;
  }
}
