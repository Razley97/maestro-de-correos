import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheService } from 'src/application/cache/cache.service';
import { ClaimBlogService } from 'src/application/claim-analysis/blog/claim-blog.service';
import { ClaimFindService } from 'src/application/claim-analysis/manage/services/claim-find.service';
import { ServiceOrderService } from 'src/application/claim-analysis/service-order/service-order.service';
import { UserService } from 'src/application/user/user.service';
import { Blog } from 'src/domain/claim-analysis/entities/blog.entity';
import { ServiceOrder } from 'src/domain/claim-analysis/entities/service-order.entity';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { User } from 'src/domain/user/user.entity';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { AMAdminService } from 'src/infraestructure/external-services/am-serv-admin/am-srv-admin.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ServiceOrderController } from './service-order.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServiceOrder, Claim, Blog, User]),
    HttpModule,
  ],
  controllers: [ServiceOrderController],
  providers: [
    LoggerService,
    ServiceOrderService,
    _365ApiService,
    ClaimBlogService,
    ClaimFindService,
    UserService,
    AMAdminService,
    CacheService,
  ],
  exports: [ServiceOrderService, ServiceOrderService],
})
export class ServiceOrderModule {}
