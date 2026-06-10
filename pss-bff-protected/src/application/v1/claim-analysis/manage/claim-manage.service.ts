import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { GetClaimDto } from './dto/get.claim.dto';
import { PutClaimDto } from './dto/put.claim.dto';

@Injectable()
export class ClaimManageService {
  constructor(private readonly httpService: HttpService) {}

  async postClaim(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getClaim({ id, userId, role }: GetClaimDto) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/${id}?userId=${userId}&role=${role}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async putClaim(id: string, putClaimDto: PutClaimDto) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/${id}`,
        putClaimDto,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getCategories() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/categories`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findVehicleByPlate(deviceId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/vehicle/${deviceId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }


  async postUnlinkOs(claimId: string, body: any) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/unlinkos/${claimId}`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
