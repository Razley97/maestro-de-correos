import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

@Injectable()
export class AMAdminService {
  private URL_AM_AUTH: string;
  private URL_AUTH: string;

  constructor(
    private readonly logger: LoggerService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.URL_AM_AUTH = this.configService.get<string>('accessManagerAdmin.url');
    this.URL_AUTH = `${this.URL_AM_AUTH}/users`;
  }

  async findByClaimsAnalystRole(count = 1) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_AUTH}/?applicationCodeName=PSS&roleCodeName=PSS_ANALYSTS_CLAIMS&page=${count}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findOne(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_AUTH}/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
