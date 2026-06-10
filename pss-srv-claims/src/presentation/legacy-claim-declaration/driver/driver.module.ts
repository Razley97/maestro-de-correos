import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverService } from 'src/application/legacy-claim-declaration/driver/driver.service';
import { LicenseClassService } from 'src/application/legacy-claim-declaration/license-class/license-class.service';
import { LicenseTypeService } from 'src/application/legacy-claim-declaration/license-type/license-type.service';
import { Driver } from 'src/domain/legacy-claim-declaration/driver.entity';
import { LicenseClass } from 'src/domain/legacy-claim-declaration/license-class.entity';
import { LicenseType } from 'src/domain/legacy-claim-declaration/license-type.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { DriverController } from './controllers/driver.controller';
import { LicenseClassController } from './controllers/license-class.controller';
import { LicenseTypeController } from './controllers/license-type.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Driver, LicenseType, LicenseClass])],
  controllers: [
    LicenseTypeController,
    LicenseClassController,
    DriverController,
  ],
  providers: [
    LoggerService,
    DriverService,
    LicenseTypeService,
    LicenseClassService,
  ],
  exports: [
    TypeOrmModule,
    LoggerService,
    DriverService,
    LicenseTypeService,
    LicenseClassService,
  ],
})
export class DriverModule {}
