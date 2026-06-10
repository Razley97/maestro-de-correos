import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentTypeService } from 'src/application/claim-declaration/document-type/document-type.service';
import { DocumentService } from 'src/application/claim-declaration/document/document.service';
import { DocumentType } from 'src/domain/claim-declaration/document/document-type.entity';
import { Document } from 'src/domain/claim-declaration/document/document.entity';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { ThirdPartyInvolvedManagementModule } from '../third-party-involved/third-party-involved-management.module';
import { DocumentController } from './document.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document, DocumentType]),
    HttpModule,
    ThirdPartyInvolvedManagementModule,
  ],
  controllers: [DocumentController],
  providers: [
    LoggerService,
    DocumentTypeService,
    DocumentService,
    CommonDocsService,
  ],
  exports: [TypeOrmModule, DocumentTypeService, DocumentService],
})
export class DocumentModule {}
