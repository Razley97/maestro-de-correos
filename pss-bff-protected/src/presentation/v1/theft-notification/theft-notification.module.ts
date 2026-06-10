import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TheftService } from 'src/application/v1/theft-notification/theft/theft.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { TheftController } from './controllers/theft.controller';

@Module({
  imports: [HttpModule],
  controllers: [TheftController],
  providers: [TheftService, LoggerService, ConfigService],
})
export class TheftNotificationModule {}
