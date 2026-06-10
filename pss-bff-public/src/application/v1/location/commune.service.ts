import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class CommuneService {
  constructor(private readonly httpService: HttpService) {}

  async findByRegionId(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/locations/communes/${id}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
