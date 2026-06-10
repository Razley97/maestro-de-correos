import { CacheModule } from '@nestjs/cache-manager';
import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppService } from './application/app.service';
import configuration from './infraestructure/config/configuration';
import { typeOrmConfig } from './infraestructure/config/type-orm-config';
import { RequestLoggerMiddleware } from './infraestructure/middlewares/request-logger.middleware';
import { AppController } from './presentation/app.controller';
import { ClaimModule } from './presentation/claim-declaration/claim/claim.module';
import { DeclarantModule } from './presentation/claim-declaration/declarant/declarant.module';
import { DocumentModule } from './presentation/claim-declaration/document/document.module';
import { DriverModule } from './presentation/claim-declaration/driver/driver.module';
import { JudicialCourtModule } from './presentation/claim-declaration/judicial-court/judicial-court.module';
import { PoliceReportModule } from './presentation/claim-declaration/police-report/police-report.module';
import { SignageModule } from './presentation/claim-declaration/signage/signage.module';
import { TheftModule } from './presentation/claim-declaration/theft/theft.module';
import { ThirdPartyInvolvedManagementModule } from './presentation/claim-declaration/third-party-involved/third-party-involved-management.module';
import { VehicleModule } from './presentation/claim-declaration/vehicle/vehicle.module';
import { AddressModule } from './presentation/location/address.module';
import { TheftNotificationModule } from './presentation/theft-notification/theft-notification.module';
import { UserModule } from './presentation/user/user.module';

@Module({
  imports: [
    CacheModule.register({
      ttl: 60000 * 5,
      max: 1000,
      isGlobal: true,
    }),
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    TypeOrmModule.forRoot(typeOrmConfig),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    DriverModule,
    ThirdPartyInvolvedManagementModule,
    ClaimModule,
    AddressModule,
    JudicialCourtModule,
    PoliceReportModule,
    SignageModule,
    DeclarantModule,
    TheftNotificationModule,
    VehicleModule,
    DocumentModule,
    UserModule,
    TheftModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
