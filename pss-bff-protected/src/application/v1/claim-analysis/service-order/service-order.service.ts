import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class ServiceOrderService {
  constructor(private readonly httpService: HttpService) {}

  async getGuarantee() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/service-orders/guarantee`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findByDeviceId(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/service-orders/device/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async create(body: any, userId: string) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/service-orders/device?userId=${userId}`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
