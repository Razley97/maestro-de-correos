import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GamaSharepointService {
  private baseUrl = '';
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    ) {
      this.baseUrl = this.configService.get<string>('sharepoint.url');
    }

  async getFile(filename: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${
          this.baseUrl
        }/documents/cluster/view?site=COMPARTIDO&list=Documentos compartidos&folder=Siniestros&file=${
          filename.split('.')[0]
        }/${filename}`,
      );
      return data;
    } catch (error) {
      console.log(error);
    }
  }
}
