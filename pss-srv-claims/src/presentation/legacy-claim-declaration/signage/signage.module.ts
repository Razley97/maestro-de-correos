import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignageService } from 'src/application/legacy-claim-declaration/signage/signage.service';
import { Signage } from 'src/domain/legacy-claim-declaration/signage.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { SignageController } from './signage.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Signage])],
  controllers: [SignageController],
  providers: [LoggerService, SignageService],
  exports: [TypeOrmModule, SignageService],
})
export class SignageModule {}
