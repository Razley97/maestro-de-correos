import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClaimDashboardService } from 'src/application/claim-analysis/dashboard/claim-dashboard.service';
import { DocumentTypeService } from 'src/application/legacy-claim-declaration/document-type/document-type.service';
import { DocumentService } from 'src/application/legacy-claim-declaration/document/document.service';
import { Document } from 'src/domain/legacy-claim-declaration/document/document.entity';
import { Repository } from 'typeorm';
import { initialData } from './document.data';

@Injectable()
export class DocumentSeedService {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly documentService: DocumentService,
    private readonly documentTypeService: DocumentTypeService,
    private readonly claimDashboardService: ClaimDashboardService,
  ) {}

  async insert() {
    const docTypes = initialData.documentTypes;
    const documents = initialData.documents;
    const { claims } = await this.claimDashboardService.findAll({
      limit: 9999,
    });

    let insertPromises = [];
    docTypes.forEach((type) =>
      insertPromises.push(this.documentTypeService.create(type)),
    );

    await Promise.all(insertPromises);
    insertPromises = [];
    const { documentTypes } = await this.documentTypeService.findAll();

    documents.forEach((document, index) =>
      insertPromises.push(
        this.documentRepository.save({
          ...document,
          documentType: documentTypes[index],
          claim: claims[0],
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.documentService.deleteAll();
    await this.documentTypeService.deleteAll();
  }
}
