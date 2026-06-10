import { HttpModule } from '@nestjs/axios';
import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppService } from './application/app.service';
import configuration from './infraestructure/config/configuration';
import { ValidateRecaptcha } from './infraestructure/decorators/validate-recaptcha.decorator';
import { RecaptchaModule } from './infraestructure/external-services/recaptcha/recaptcha.module';
import { LoggerService } from './infraestructure/logger/logger.service';
import { RequestLoggerMiddleware } from './infraestructure/middlewares/request-logger.middleware';
import { AppController } from './presentation/app.controller';
import { ClaimModule } from './presentation/v1/claim-declaration/claim/claim.module';
import { DocumentModule } from './presentation/v1/claim-declaration/document/document.module';
import { DriverModule } from './presentation/v1/claim-declaration/driver/driver.module';
import { LocationModule } from './presentation/v1/claim-declaration/location/location.module';
import { SignageModule } from './presentation/v1/claim-declaration/signage/signage.module';
import { VehicleModule } from './presentation/v1/claim-declaration/vehicle/vehicle.module';
import { TheftNotificationModule } from './presentation/v1/theft-notification/theft-notification.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    ClaimModule,
    LocationModule,
    SignageModule,
    DriverModule,
    VehicleModule,
    DocumentModule,
    HttpModule,
    RecaptchaModule,
    TheftNotificationModule,
  ],
  controllers: [AppController],
  providers: [
    ValidateRecaptcha,
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    LoggerService,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
