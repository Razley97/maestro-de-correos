import { HttpException, Injectable } from '@nestjs/common';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';

@Injectable()
export class TheftNotificationService {
  constructor(private readonly pssSrvClaimsService: PssSrvClaimsService) {}

  async save(body: any) {
    try {
      return await this.pssSrvClaimsService.postTheftNotification(body);
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async verify(body: any) {
    try {
      return await this.pssSrvClaimsService.verify(body);
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }
}
