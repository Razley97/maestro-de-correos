import { HttpModule } from '@nestjs/axios';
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
import { BlackListModule } from './presentation/black-list/black-list.module';
import { MailMasterModule } from './presentation/mail-master/mail-master.module';
import { ClaimAnalysisModule } from './presentation/claim-analysis/claim-analysis.module';
import { ClaimModule } from './presentation/legacy-claim-declaration/claim/claim.module';
import { DeclarantModule } from './presentation/legacy-claim-declaration/declarant/declarant.module';
import { DocumentModule } from './presentation/legacy-claim-declaration/document/document.module';
import { DriverModule } from './presentation/legacy-claim-declaration/driver/driver.module';
import { JudicialCourtModule } from './presentation/legacy-claim-declaration/judicial-court/judicial-court.module';
import { PoliceReportModule } from './presentation/legacy-claim-declaration/police-report/police-report.module';
import { SignageModule } from './presentation/legacy-claim-declaration/signage/signage.module';
import { ThirdPartyInvolvedManagementModule } from './presentation/legacy-claim-declaration/third-party-involved/third-party-involved-management.module';
import { VehicleModule } from './presentation/legacy-claim-declaration/vehicle/vehicle.module';
import { AddressModule } from './presentation/location/address.module';
import { SeedModule } from './presentation/seed/seed.module';
import { ServiceOrderModule } from './presentation/service-order/service-order.module';
import { TheftModule } from './presentation/theft-notification/theft/theft.module';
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
        limit: 10,
      },
    ]),
    SeedModule,
    DriverModule,
    ThirdPartyInvolvedManagementModule,
    ClaimModule,
    AddressModule,
    JudicialCourtModule,
    PoliceReportModule,
    SignageModule,
    DeclarantModule,
    VehicleModule,
    DocumentModule,
    ClaimAnalysisModule,
    ServiceOrderModule,
    UserModule,
    TheftModule,
    HttpModule,
    BlackListModule,
    MailMasterModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
