import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { UserDecorator } from 'src/infraestructure/auth/decorators/get-user.decorator';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class ClaimDashboardService {
  constructor(private readonly httpService: HttpService) {}

  async findAll(query: Record<string, any>) {
    const queryString = objectToQueryString(query);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async exports(query: Record<string, any>) {
    const queryString = objectToQueryString(query);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/exports/xlsx?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async report(user: UserDecorator, query: Record<string, any>) {
    try {
      const queryString = objectToQueryString({ ...user, ...query });
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/report?${queryString}`,
      );
      console.log(data);
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findSupervisorList() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/supervisors`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
