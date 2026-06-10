import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PoliceReportService } from 'src/application/legacy-claim-declaration/police-report/police-report.service';
import { PoliceReport } from 'src/domain/legacy-claim-declaration/police-report.entity';
import { LoggerService } from '../../../infraestructure/logger/logger.service';
import { JudicialCourtModule } from '../judicial-court/judicial-court.module';
import { PoliceReportController } from './police-report.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PoliceReport]), JudicialCourtModule],
  controllers: [PoliceReportController],
  providers: [LoggerService, PoliceReportService],
  exports: [TypeOrmModule, PoliceReportService],
})
export class PoliceReportModule {}
