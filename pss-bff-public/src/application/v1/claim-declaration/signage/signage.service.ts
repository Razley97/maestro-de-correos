import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class SignageService {
  constructor(private readonly httpService: HttpService) {}

  async findAll() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/signages`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
