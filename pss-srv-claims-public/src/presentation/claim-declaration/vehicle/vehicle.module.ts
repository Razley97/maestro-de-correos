import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheService } from 'src/application/cache/cache.service';
import { TheftService } from 'src/application/claim-declaration/theft/theft.service';
import { VehicleApiService } from 'src/application/claim-declaration/vehicle/vehicle-api.service';
import { VehicleService } from 'src/application/claim-declaration/vehicle/vehicle.service';
import { Vehicle } from 'src/domain/claim-declaration/vehicle.entity';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { VehicleController } from './controllers/vehicle.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Vehicle, Theft]), HttpModule],
  controllers: [VehicleController],
  providers: [
    LoggerService,
    VehicleService,
    VehicleApiService,
    _365ApiService,
    TheftService,
    CacheService,
  ],
  exports: [TypeOrmModule, VehicleService, VehicleApiService],
})
export class VehicleModule {}
