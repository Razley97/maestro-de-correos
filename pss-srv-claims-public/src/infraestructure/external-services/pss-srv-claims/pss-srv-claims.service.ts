import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { BuildAnexoADto } from './dto/build-anexoa.dto';

@Injectable()
export class PssSrvClaimsService {
  constructor(private readonly httpService: HttpService) {}

  async buildAnexoA(body: BuildAnexoADto) {
    console.log('Body', body);
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.URL_PSS_SRV_CLAIMS}/api/claim-analysis/mailer/preventive/anexoa`,
        body,
      );

      return data;
    } catch (error) {
      console.log('AXIOS ERROR', error);
      // handleAxiosExceptions(error);
    }
  }
}
