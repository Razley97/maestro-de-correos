import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DocumentService } from 'src/application/v1/claim-declaration/document/document.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto/crypto.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { DocumentController } from './document.controller';

@Module({
  imports: [HttpModule],
  providers: [
    PssSrvClaimsService,
    DocumentService,
    ApiKeyGuard,
    CryptoJsService,
    LoggerService,
  ],
  controllers: [DocumentController],
})
export class DocumentModule {}
