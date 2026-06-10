import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TheftService } from 'src/application/theft-notification/theft/theft.service';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { Theft } from 'src/domain/theft-notification/theft.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ClaimAnalysisModule } from 'src/presentation/claim-analysis/claim-analysis.module';
import { TheftController } from './theft.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Theft, Claim]),
    forwardRef(() => ClaimAnalysisModule),
  ],
  controllers: [TheftController],
  providers: [LoggerService, TheftService],
  exports: [TypeOrmModule, LoggerService, TheftService],
})
export class TheftModule {}
