import { Module } from '@nestjs/common';
import { S3Service } from 'src/application/s3/s3.service';
import { XlsxService } from 'src/application/s3/xlsx.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { S3Controller } from './s3.controller';
import { XlsxController } from './xlsx.controller';

@Module({
  providers: [LoggerService, S3Service, XlsxService],
  controllers: [S3Controller, XlsxController],
  exports: [S3Service],
})
export class S3Module {}
