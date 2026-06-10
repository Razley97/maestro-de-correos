import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';
import { ServiceOrderService } from '../../../../application/v1/claim-analysis/service-order/service-order.service';

@Controller('v1')
export class ServiceOrderController {
  constructor(private readonly serviceOrderService: ServiceOrderService) {}

  @Get('claims/service-orders/guarantee')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getGuarantee() {
    return this.serviceOrderService.getGuarantee();
  }
  @Get('claims/service-orders/:deviceId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  findByDeviceId(@Param('deviceId') deviceId: string) {
    return this.serviceOrderService.findByDeviceId(deviceId);
  }

  @Post('claims/service-orders')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  createBy(@Body() body: any, @GetUser() user: UserDecorator) {
    return this.serviceOrderService.create(body, user.userId);
  }
}
