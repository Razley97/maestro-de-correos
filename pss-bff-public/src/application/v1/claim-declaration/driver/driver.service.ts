import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class DriverService {
  constructor(private readonly httpService: HttpService) {}

  async findAllLicenseTypes() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/drivers/license-types`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findAllLicenseClasses() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/drivers/license-classes`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
