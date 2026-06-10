import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class TotalLossService {
  constructor(private readonly httpService: HttpService) {}

  async getTypes() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/total-loss/types`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getDescriptions(type: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/total-loss/descriptions/${type}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getCoverage(description: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/total-loss/coverage/${description}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getLocations() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/total-loss/locations`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getGpsStatusses() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/total-loss/gps-statusses`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
