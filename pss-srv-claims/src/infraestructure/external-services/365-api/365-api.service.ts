import { HttpService } from '@nestjs/axios';
import {
    Injectable,
    NotFoundException,
    ServiceUnavailableException,
} from '@nestjs/common';
import { CacheService } from 'src/application/cache/cache.service';
import { Create365OrderListDto } from 'src/application/claim-analysis/service-order/dto/create.365order.dto';
import { Update365OrderDto } from 'src/application/claim-analysis/service-order/dto/update.365order.dto';
import {
    OSDescriptionsEnum,
    OSTypesEnum,
} from 'src/application/claim-analysis/service-order/enums/OS365.enum';
import { GetCustomerDto } from 'src/application/legacy-claim-declaration/declarant/dto/get.customer.dto';
import { formatObject } from 'src/infraestructure/common/helpers/query-string-parser.helper';
import { LoggerService } from '../../logger/logger.service';
import { AnexoA } from './interfaces/anexo-a-interface';

@Injectable()
export class _365ApiService {
  constructor(
    private readonly httpService: HttpService,
    private readonly loggerService: LoggerService,
    private readonly cacheService: CacheService,
  ) {}

  async getVehicleByDeviceId(deviceId: string) {
    try {
      const url = process.env.URL_365_GET_VEHICLE;

      const { data } = await this.httpService.axiosRef.post(url, {
        patente: deviceId,
      });

      return data;
    } catch (error) {
      this.loggerService.customInfo('365.getVehicleByDeviceId', {
        message: error.message,
      });

      if (error?.response?.status === 404) {
        return null;
      }

      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.getVehicleByDeviceId', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  async getOSByDeviceId(deviceId: string) {
    try {
      const url = process.env.URL_365_GET_OS;

      const { data } = await this.httpService.axiosRef.post(url, {
        patente: deviceId,
      });
      // console.log('getOSByDeviceId', data);
      return data;
    } catch (error) {
      if (error?.response?.status === 404)
        throw new NotFoundException(
          'The device id has no associated service orders',
        );
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.getOSByDeviceId', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  async createOS({
    deviceId,
    customerIdentityNumber,
    warrantyClaim,
    comments,
    userPersonalNumber,
  }: Create365OrderListDto) {
    const cacheKey = `data:${deviceId}${customerIdentityNumber}${userPersonalNumber}`;
    const cachedData = await this.cacheService.get(cacheKey);

    this.loggerService.customInfo('_365ApiService.createOS', {
      message: 'Datos en caché antes de la ejecución',
      cachedData,
    });

    // Verifica si ya se ha completado la solicitud anteriormente
    if (cachedData?.status === 201) {
      this.loggerService.customInfo('_365ApiService.createOS', {
        message: 'Respuesta con status 201 encontrada en caché',
        cachedData,
      });
      return cachedData;
    }

    // Inicia el proceso estableciendo el estado a 100
    await this.cacheService.set(
      cacheKey,
      { status: 100, os: null, message: 'Processing...' },
      60000,
    );

    this.loggerService.customInfo('_365ApiService.createOS', {
      message: 'Caché actualizada a status 100',
    });

    try {
      const url = process.env.URL_365_CREATE_OS;

      const params = {
        DeviceId: deviceId,
        WorkshopLocationId: 'SUCGAMA_08',
        Comments: comments,
        CustAccount: customerIdentityNumber,
        Reclamacion_Garantia: warrantyClaim,
        WorkerResponsible_PersonnelNumber: userPersonalNumber,
      };

      this.loggerService.customInfo('365.createOS', {
        message: 'Enviando solicitud al servicio externo',
        params,
      });

      await this.httpService.axiosRef
        .post(url, params)
        .then(async ({ data }) => {
          console.log('RESPONSE', data);
          if (data?.mensaje) {
            const response = {
              status: 201,
              message: data.mensaje,
              os: this.extractServiceOrderCode(data.mensaje),
            };

            // Verifica que el response se ha generado correctamente
            this.loggerService.customInfo('365.createOS', {
              message: 'Respuesta recibida del servicio externo',
              response,
            });

            // Actualiza la caché con la respuesta final
            await this.cacheService.set(cacheKey, response, 60 * 1000 * 1);

            this.loggerService.customInfo('365.createOS', {
              message: 'Caché actualizada con status 201',
              response,
            });
          } else {
            throw new Error(
              'No se recibió un mensaje válido del servicio externo.',
            );
          }
        })
        .catch((error) => console.log(error));

      return cachedData;
    } catch (error) {
      this.loggerService.customError('365.createOS', {
        error: error.message || error,
      });

      // Retorna un error personalizado o lanza una excepción si es necesario
      return {
        status: error.codigo || 500,
        message: error.message || 'Error inesperado en servicio 365',
      };
    }
  }

  async updateStatusOs({
    TypeId,
    TipoOrdenServicio,
    ...rest
  }: Update365OrderDto) {
    try {
      const url = process.env.URL_365_UPDATE_OS;

      const params = {
        ...rest,
        TypeId,
        TipoOrdenServicio,
        identificador: 2,
      };
      const formatedParams = formatObject(params);
      this.loggerService.customInfo('365.updateStatusOs', {
        formatedParams,
      });
      const { data } = await this.httpService.axiosRef.post(
        url,
        formatedParams,
      );

      return data;
    } catch (error) {
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.updateStatusOs', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  async updateOS({ identificador = 2, ...rest }: Update365OrderDto) {
    try {
      const url = process.env.URL_365_UPDATE_OS;

      if (identificador === 1) {
        // it's necesary send all paramerts
        const params = Object.assign({}, this.getInitialParamsOs(), rest, {
          TypeId: OSTypesEnum.NO_DENUNCI,
          TipoOrdenServicio: OSDescriptionsEnum.NO_DENUNCI,
          identificador,
        });
        const formatedParams = formatObject(params);
        this.loggerService.customInfo('365.updateOS', {
          formatedParams,
        });
        const { data } = await this.httpService.axiosRef.post(
          url,
          formatedParams,
        );
        return data;
      }

      if (identificador === 2) {
        // it's necesary send all paramerts
        const params = Object.assign({}, this.getInitialParamsOs(), rest, {
          identificador,
        });
        const formatedParams = formatObject(params);
        this.loggerService.customInfo('365.updateOS', {
          formatedParams,
        });
        const { data } = await this.httpService.axiosRef.post(
          url,
          formatedParams,
        );
        return data;
      }
    } catch (error) {
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.updateOS', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  async getCustomerData({ deviceId, customerIdentityNumber }: GetCustomerDto) {
    try {
      const url = process.env.URL_365_GET_CUSTOMER;

      const params = {
        Patente: deviceId,
        Rut_Cliente: customerIdentityNumber,
      };
      this.loggerService.customInfo('365.getCustomerData', {
        params,
      });
      const { data } = await this.httpService.axiosRef.post(url, params);
      return data;
    } catch (error) {
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.getCustomerData', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  // Deprecated
  async sendAnexoA(payload: AnexoA) {
    try {
      const url = process.env.M365_SEND_ANEXO_SRV_URL;
      this.loggerService.customInfo('365.sendAnexoA', {
        params: payload,
      });
      const { data } = await this.httpService.axiosRef.post(url, payload);

      return data;
    } catch (error) {
      console.log(error);
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.sendAnexoA', {
          message: 'Exception has been sended',
        }),
      );

      this.handles65AxiosExceptions(error);
    }
  }

  async send365exceptions(error: any) {
    try {
      const url = process.env.URL_365_SEND_EXCEPTIONS;
      const params = {
        method: error?.config?.method,
        url: error?.config?.url,
        body: error?.config?.data,
      };
      this.loggerService.customInfo('365.send365exceptions', {
        params,
      });
      await this.httpService.axiosRef.post(url, params);
    } catch (error) {
      if (error?.response?.data) {
        this.loggerService.customError('365.send365exceptions', {
          dataError: error.response.data,
        });
      } else {
        this.loggerService.customError('365.send365exceptions', {
          error: error?.message,
        });
      }
    }
  }

  private handles65AxiosExceptions = (error) => {
    if (error.response) {
      console.log({
        method: error?.config?.method,
        url: error?.config?.url,
        error: error?.response?.data,
      });
      throw new ServiceUnavailableException(
        'An error has occurred in the 365 service',
      );
    } else if (error.request) {
      console.log(error.request);
      throw new ServiceUnavailableException(
        'An error has occurred in the 365 service',
      );
    } else {
      console.log(error.message);
      throw new ServiceUnavailableException('please chek your server logs');
    }
  };

  private getInitialParamsOs() {
    return {
      OrdenDeServicio: null,
      identificador: null,
      grupoReclamacionGarantia: null,
      comentario1: null,
      comentario2: null,
      ubicacion: null,
      TypeId: null,
      TipoOrdenServicio: null,
    };
  }

  private extractServiceOrderCode(message: string): string | null {
    const regex = /OS-(\d+)/;
    const match = regex.exec(message);
    return match ? match[0] : null;
  }
}
