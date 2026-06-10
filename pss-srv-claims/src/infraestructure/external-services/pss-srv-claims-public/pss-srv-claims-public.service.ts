import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class PssClaimPublicService {
  private readonly baseUrl = process.env.PSS_SRV_CLAIMS_PUBLIC_URL;
  constructor(private readonly httpService: HttpService) {}

  async sendClaimDeclarationMail(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${this.baseUrl}/api/claims/mailer/${claimId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
