import { HttpModule } from '@nestjs/axios';
import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppService } from './application/app.service';
import { AuthPermissionsMiddleware } from './infraestructure/auth/middlewares/auth-permissions.middleware';
import configuration from './infraestructure/config/configuration';
import { LoggerService } from './infraestructure/logger/logger.service';
import { RequestLoggerMiddleware } from './infraestructure/middlewares/request-logger.middleware';
import { AppController } from './presentation/app.controller';
import { AuthModule } from './presentation/v1/auth/auth.module';
import { ClaimAnalysisModule } from './presentation/v1/claim-analysis/claim-analysis.module';
import { MailMasterBffModule } from './presentation/v1/mail-master/mail-master.module';
import { TheftNotificationModule } from './presentation/v1/theft-notification/theft-notification.module';

// TODO: CREATE AUTH MODULE WITH HTTPMODULE AND AUTH SERVICES
@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      load: [configuration],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 30,
      },
    ]),
    ClaimAnalysisModule,
    AuthModule,
    TheftNotificationModule,
    MailMasterBffModule,
  ],
  controllers: [AppController],
  providers: [
    LoggerService,
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    consumer
      .apply(AuthPermissionsMiddleware)
      .exclude(
        { path: '/status', method: RequestMethod.GET },
        {
          path: 'v1/claims/documents-client/:documentId',
          method: RequestMethod.POST,
        },
        {
          path: 'v1/claims/documents/public',
          method: RequestMethod.GET,
        },
        {
          path: 'v1/claims/documents/anexoa',
          method: RequestMethod.GET,
        },
        {
          path: 'v1/claims/documents/public/:documentId',
          method: RequestMethod.PUT,
        },
        { path: 'v1/seed', method: RequestMethod.GET },
        { path: 'v1/seed/history', method: RequestMethod.POST },
      )
      .forRoutes('*');
  }
}
