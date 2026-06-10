import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Create365OrderListDto } from 'src/application/claim-analysis/service-order/dto/create.365order.dto';
import { CreateOsParams } from 'src/application/claim-analysis/service-order/dto/create.service-order-query.dto';
import { Get365OrderListDto } from 'src/application/claim-analysis/service-order/dto/get.365order-list.dto';
import { ServiceOrderService } from 'src/application/claim-analysis/service-order/service-order.service';

@Controller('service-orders')
export class ServiceOrderController {
  constructor(private readonly serviceOrderService: ServiceOrderService) {}

  @Get('device/:deviceId')
  getServiceOrder(@Param() getOrderList: Get365OrderListDto) {
    return this.serviceOrderService.findByDeviceId(getOrderList);
  }

  @Post('device')
  async createServiceOrder(
    @Body() createOrderListDto: Create365OrderListDto,
    @Query() createOsParams: CreateOsParams,
  ) {
    try {
      const result = await this.serviceOrderService.createOS(
        createOrderListDto,
        createOsParams,
      );

      if (result.status !== 201 && result.status !== 100) {
        throw new HttpException(
          result.status == 500
            ? 'Ejecutivo no existe cargado en ERP'
            : result.message,
          result.status || HttpStatus.INTERNAL_SERVER_ERROR,
          {
            cause: result.message,
          },
        );
      }
      return result;
    } catch (error) {
      console.log(error);
    }
  }

  @Get('guarantee')
  getWarratyList() {
    return this.serviceOrderService.getClaimWarrantyList();
  }
}
