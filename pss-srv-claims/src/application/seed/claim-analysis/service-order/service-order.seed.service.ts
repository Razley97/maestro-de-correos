import { Injectable } from '@nestjs/common';
import { ServiceOrderService } from '../../../claim-analysis/service-order/service-order.service';

@Injectable()
export class ServiceOrderSeedService {
  constructor(private readonly serviceOrderService: ServiceOrderService) {}

  async deleteTables() {
    await this.serviceOrderService.deleteAll();
  }
}
