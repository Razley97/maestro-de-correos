import { HttpException, Injectable } from '@nestjs/common';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { CreateClaimDto } from './dto/create.claim.dto';

@Injectable()
export class ClaimService {
  constructor(private readonly pssSrvClaimsService: PssSrvClaimsService) {}

  async findTypes(body: any) {
    try {
      return await this.pssSrvClaimsService.findClaimTypes(body);
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async create(createClaimDto: CreateClaimDto) {
    try {
      return await this.pssSrvClaimsService.createClaim(createClaimDto);
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async trackingDocuments(shortId: string) {
    try {
      return await this.pssSrvClaimsService.trackingDocumentsByShortId(shortId);
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async getShortId() {
    try {
      return await this.pssSrvClaimsService.getShortId();
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }
}
