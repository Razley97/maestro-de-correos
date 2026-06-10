import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GamaSharepointService {
  private readonly baseUrl = process.env.SHAREPOINT_SRV_URL;
  constructor(private readonly httpService: HttpService) {}

  async getFile(filename: string, subfolder: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.baseUrl}/documents/cluster/view?site=COMPARTIDO&list=Documentos compartidos&folder=Siniestros&file=${subfolder}/${filename}`,
      );
      return data;
    } catch (error) {
      console.log(error);
    }
  }
}
