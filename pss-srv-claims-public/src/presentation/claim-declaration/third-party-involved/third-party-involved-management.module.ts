import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThirdPartyInvolvedManagementService } from 'src/application/claim-declaration/third-party-involved/third-party-involved-management.service';
import { ThirdPartyInvolved } from 'src/domain/claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { ThirdPartyVehicleInformation } from 'src/domain/claim-declaration/third-party-involved/entities/third-party-vehicle-information.entity';
import { ThirdPartyInvolvedModule } from 'src/domain/claim-declaration/third-party-involved/third-party-involved.module';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ThirdPartyInvolvedController } from './third-party-involved.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ThirdPartyInvolved,
      ThirdPartyVehicleInformation,
    ]),
    ThirdPartyInvolvedModule,
  ],
  controllers: [ThirdPartyInvolvedController],
  providers: [LoggerService, ThirdPartyInvolvedManagementService],
  exports: [
    TypeOrmModule,
    ThirdPartyInvolvedManagementService,
    ThirdPartyInvolvedModule,
  ],
})
export class ThirdPartyInvolvedManagementModule {}
