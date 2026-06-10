import { Injectable } from '@nestjs/common';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';

@Injectable()
export class ClaimCauseService {
  constructor(private readonly pssSrvClaimsService: PssSrvClaimsService) {}

  async findByClaimTypeId(id: string) {
    try {
      return await this.pssSrvClaimsService.findByClaimTypeId(id);
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
