import { HttpService } from '@nestjs/axios';
import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CacheService } from 'src/application/cache/cache.service';
import { GetCustomerDto } from 'src/application/claim-declaration/declarant/dto/get.customer.dto';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { AnexoA } from './interfaces/anexo-a-interface';
import { PrivateCustomerData } from './interfaces/private-customer-data';

@Injectable()
export class _365ApiService {
  constructor(
    private readonly httpService: HttpService,
    private readonly loggerService: LoggerService,
    private readonly cacheService: CacheService,
  ) {}

  async getPrivateDataByDeviceId(
    deviceId: string,
  ): Promise<PrivateCustomerData> {
    try {
      const cacheKey = `data:${deviceId}`;
      const cachedData = await this.cacheService.get(cacheKey);
      const url = process.env.URL_365_GET_PRIVATE_DATA;
      this.loggerService.customInfo('_365ApiService.getPrivateDataByDeviceId', {
        cachedData,
      });
      if (cachedData) {
        return cachedData;
      }

      const { data } = await this.httpService.axiosRef.post(url, {
        patente: deviceId,
      });

      return data;
    } catch (error) {
      if (error?.response?.data?.Code?.includes('404')) {
        throw new NotFoundException('The device id was not found');
      }
      handleAxiosExceptions(error);
    }
  }

  async getVehicleByDeviceId(deviceId: string) {
    try {
      const cacheKey = `data:${deviceId}`;
      const url = process.env.URL_365_GET_VEHICLE;

      const { data } = await this.httpService.axiosRef.post(url, {
        patente: deviceId,
      });

      await this.cacheService.set(cacheKey, data, 60000 * 60 * 24);

      return data;
    } catch (error) {
      if (error?.response?.data?.Code?.includes('404')) {
        throw new NotFoundException('The device id was not found');
      }
      handleAxiosExceptions(error);
    }
  }

  async getCustomerData({ deviceId, customerIdentityNumber }: GetCustomerDto) {
    try {
      const url = process.env.URL_365_GET_CUSTOMER;

      const { data } = await this.httpService.axiosRef.post(url, {
        Patente: deviceId,
        Rut_Cliente: customerIdentityNumber,
      });
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  // Deprecated
  async sendAnexoA(payload: AnexoA) {
    try {
      const url =
        'https://prod-02.brazilsouth.logic.azure.com:443/workflows/16bc37ba06024062a84258634f15d8fa/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=AnHIHDnnuKYvP7-WsAB9yv_uc7qqRmrHrGXkJdMG2FQ';
      this.loggerService.customInfo('365.sendAnexoA', {
        params: payload,
      });
      const { data } = await this.httpService.axiosRef.post(url, payload);

      return data;
    } catch (error) {
      this.send365exceptions(error).then(() =>
        this.loggerService.customInfo('365.sendAnexoA', {
          message: 'Exception has been sended',
        }),
      );

      if (
        error?.response?.data?.mensaje_respuesta?.includes('already exists')
      ) {
        return {
          status: 409,
          message: error.response.data.mensaje_respuesta,
        };
      }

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
      console.log(error);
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
}
