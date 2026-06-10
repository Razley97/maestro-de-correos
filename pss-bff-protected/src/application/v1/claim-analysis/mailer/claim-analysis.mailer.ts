import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class ClaimAnalysisMailerService {
  constructor(private readonly httpService: HttpService) {}

  async sendClaimDeclarationMail(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/mailer/declaration/${claimId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async sendFirstPreventive(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/mailer/first-preventive/${claimId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async sendSecondPreventive(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/mailer/second-preventive/${claimId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async sendThirdPreventive(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/mailer/third-preventive/${claimId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async listenerEmail(body: string) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/mailer/listener/preventive`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
