import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class VehicleService {
  constructor(private readonly httpService: HttpService) {}

  async findOne(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/vehicles/${id}`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
