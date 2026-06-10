import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TheftService } from 'src/application/claim-declaration/theft/theft.service';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { TheftController } from './theft.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Theft])],
  controllers: [TheftController],
  providers: [LoggerService, TheftService],
  exports: [TypeOrmModule],
})
export class TheftModule {}
