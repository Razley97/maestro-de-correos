import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JudicialCourtService } from 'src/application/claim-declaration/judicial-court/judicial-court.service';
import { JudicialCourt } from 'src/domain/claim-declaration/judicial-court.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { JudicialController } from './judicial-court.controller';

@Module({
  imports: [TypeOrmModule.forFeature([JudicialCourt])],
  controllers: [JudicialController],
  providers: [LoggerService, JudicialCourtService],
  exports: [JudicialCourtService],
})
export class JudicialCourtModule {}
