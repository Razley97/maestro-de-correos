import { Body, Controller, Post } from '@nestjs/common';
import { GetCustomerDto } from 'src/application/legacy-claim-declaration/declarant/dto/get.customer.dto';
import { GetCustomerService } from 'src/application/legacy-claim-declaration/declarant/get.customer.service';

@Controller('declarants')
export class DeclarantController {
  constructor(private readonly getCustomerService: GetCustomerService) {}

  @Post('customers')
  getcustomerData(@Body() getCustomerDto: GetCustomerDto) {
    return this.getCustomerService.findOne(getCustomerDto);
  }
}
