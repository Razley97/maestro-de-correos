import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { PutClaimAnalystDto } from './dto/put.claim-analyst.dto';

@Injectable()
export class ClaimAnalystService {
  constructor(private readonly httpService: HttpService) {}

  async getAnalystSelectorList() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/analysts`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async reassignAnalystOnClaim(
    putClaimAnalystDto: PutClaimAnalystDto,
    userId: string,
  ) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/analysts?userId=${userId}`,
        putClaimAnalystDto,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
