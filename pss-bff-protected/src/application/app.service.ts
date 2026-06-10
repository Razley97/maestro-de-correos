import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { parseFileToFormData } from 'src/infraestructure/common/utils/form-data-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class AppService {
  constructor(private readonly httpService: HttpService) {}
  getHello(): string {
    return 'Hello World!';
  }

  async seed() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/seed`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async loadHistory(file: Express.Multer.File) {
    try {
      const formData = parseFileToFormData(file);
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/seed/history`,
        formData,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
