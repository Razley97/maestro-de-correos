import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { UserDecorator } from 'src/infraestructure/auth/decorators/get-user.decorator';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class ClaimStatusService {
  constructor(private readonly httpService: HttpService) {}

  async getStatuses() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/statuses`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async putStatusByclaimId(
    id: string,
    body: any,
    { userId, role }: UserDecorator,
  ) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/statuses/${id}?userId=${userId}&role=${role}`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
