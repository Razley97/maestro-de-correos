import { Injectable } from '@nestjs/common';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { GetCustomerDto } from './dto/get.customer.dto';
import { GetPublicCustomerDto } from './dto/get.public-customer.dto';

@Injectable()
export class GetCustomerService {
  constructor(private readonly pssSrvClaimsService: PssSrvClaimsService) {}

  findOne(getCustomerDto: GetCustomerDto) {
    return this.pssSrvClaimsService.getCustomerData(getCustomerDto);
  }

  findOnePublic(getCustomerDto: GetPublicCustomerDto) {
    return this.pssSrvClaimsService.getPublicCustomerData(getCustomerDto);
  }
}
