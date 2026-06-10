import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class TheftService {
  private URL_PSS_CLAIMS: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.URL_PSS_CLAIMS = `${this.configService.get<string>(
      'pssClaim.url',
    )}/api`;
  }

  async assignTheftInToClaim(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts/assign`,
        body,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async activateDeactivate(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts/activate-deactivate`,
        body,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAllByPlate(deviceId: any) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts/list/${deviceId}`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAll(theftPaginationDto: any) {
    const queryString = objectToQueryString(theftPaginationDto);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts?${queryString}`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getSupervisorsFromFindAll(theftPaginationDto: any) {
    const queryString = objectToQueryString(theftPaginationDto);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts/get-supervisors?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getFindOne(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/theft-notification/thefts/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
