import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommuneService } from 'src/application/legacy-claim-declaration/commune/commune.service';
import { RegionService } from 'src/application/legacy-claim-declaration/region/region.service';
import { AddressService } from 'src/application/location/address.service';
import { Address } from 'src/domain/legacy-claim-declaration/location/address.entity';
import { Commune } from 'src/domain/legacy-claim-declaration/location/commune.entity';
import { Region } from 'src/domain/legacy-claim-declaration/location/region.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { AddressController } from './address.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Address, Region, Commune])],
  controllers: [AddressController],
  providers: [LoggerService, RegionService, CommuneService, AddressService],
  exports: [TypeOrmModule, RegionService, CommuneService, AddressService],
})
export class AddressModule {}
