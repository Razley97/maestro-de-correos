import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppService } from './application/app.service';
import configuration from './infraestructure/config/configuration';
import { LoggerService } from './infraestructure/logger/logger.service';
import { AppController } from './presentation/app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
    }),
    // TypeOrmModule.forRoot(typeOrmConfig),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    LoggerService,
  ],
})
export class AppModule {}
