import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ThirdPartyInvolvedInformation } from './entities/third-party-involved-information.entity';
import { ThirdPartyPersonOrPropertyInformation } from './entities/third-party-person-or-property-information.entity';
import { ThirdPartyVehicleInformation } from './entities/third-party-vehicle-information.entity';
import { ThirdPartyInvolvedInformationService } from './services/third-party-involved-information.service';
import { ThirdPartyInvolvedService } from './services/third-party-involved.service';
import { ThirdPartyPersonOrPropertyService } from './services/third-party-person-or-property.service';
import { ThirdPartyVehicleService } from './services/third-party-vehicle.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ThirdPartyInvolved,
      ThirdPartyInvolvedInformation,
      ThirdPartyVehicleInformation,
      ThirdPartyPersonOrPropertyInformation,
    ]),
  ],
  exports: [
    ThirdPartyInvolvedService,
    ThirdPartyInvolvedInformationService,
    ThirdPartyVehicleService,
    ThirdPartyPersonOrPropertyService,
  ],
  providers: [
    LoggerService,
    ThirdPartyInvolvedService,
    ThirdPartyInvolvedInformationService,
    ThirdPartyVehicleService,
    ThirdPartyPersonOrPropertyService,
  ],
})
export class ThirdPartyInvolvedModule {}
