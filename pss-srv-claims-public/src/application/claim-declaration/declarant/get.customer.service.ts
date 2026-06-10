import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { GetCustomerDto } from './dto/get.customer.dto';

export class GetCustomerService {
  constructor(private readonly _365APIService356: _365ApiService) {}

  findOne(getCustomerDto: GetCustomerDto) {
    return this._365APIService356.getCustomerData(getCustomerDto);
  }
}
