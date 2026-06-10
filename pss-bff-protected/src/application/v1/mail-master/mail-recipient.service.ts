import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class MailRecipientBffService {
  private URL_PSS_CLAIMS: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.URL_PSS_CLAIMS = `${this.configService.get<string>(
      'pssClaim.url',
    )}/api`;
  }

  async create(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${this.URL_PSS_CLAIMS}/mail-master/recipients`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAll(query: any) {
    const queryString = objectToQueryString(query);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/mail-master/recipients?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findOne(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/mail-master/recipients/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async update(id: string, body: any) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${this.URL_PSS_CLAIMS}/mail-master/recipients/${id}`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async remove(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.delete(
        `${this.URL_PSS_CLAIMS}/mail-master/recipients/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAllRecipientTypes() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/mail-master/recipient-types`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAllNotificationTypes() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_PSS_CLAIMS}/mail-master/notification-types`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
