import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeclarantService } from 'src/application/legacy-claim-declaration/declarant/declarant.service';
import { GetCustomerService } from 'src/application/legacy-claim-declaration/declarant/get.customer.service';
import { Declarant } from 'src/domain/legacy-claim-declaration/declarant.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { DeclarantController } from './declarant.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Declarant])],
  controllers: [DeclarantController],
  providers: [GetCustomerService, DeclarantService, LoggerService],
  exports: [TypeOrmModule, DeclarantService],
})
export class DeclarantModule {}
