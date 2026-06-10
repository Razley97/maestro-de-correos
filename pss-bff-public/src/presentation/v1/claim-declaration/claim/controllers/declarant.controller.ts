import {
  Body,
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { GetCustomerDto } from 'src/application/v1/claim-declaration/declarant/dto/get.customer.dto';
import { GetPublicCustomerDto } from 'src/application/v1/claim-declaration/declarant/dto/get.public-customer.dto';
import { GetCustomerService } from 'src/application/v1/claim-declaration/declarant/get.customer.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class DeclarantController {
  constructor(private readonly getCustomerService: GetCustomerService) {}

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('declarants/customers')
  @UseGuards(ApiKeyGuard)
  @UseInterceptors(AnyFilesInterceptor())
  uploadTemporalDocument(@Body() getCustomerDto: GetCustomerDto) {
    return this.getCustomerService.findOne(getCustomerDto);
  }

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('declarants/public')
  @UseGuards(ApiKeyGuard)
  @UseInterceptors(AnyFilesInterceptor())
  getPublicCustomer(@Body() getCustomerDto: GetPublicCustomerDto) {
    return this.getCustomerService.findOnePublic(getCustomerDto);
  }
}
