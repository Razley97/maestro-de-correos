import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentType } from 'src/domain/legacy-claim-declaration/document/document-type.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto';

@Injectable()
export class DocumentTypeService extends BaseService<DocumentType> {
  constructor(
    @InjectRepository(DocumentType)
    private readonly documentTypeRepository: Repository<DocumentType>,
    private readonly logger: LoggerService,
  ) {
    super(documentTypeRepository);
  }

  async findAll() {
    const [documentTypes, count] =
      await this.documentTypeRepository.findAndCount();
    return {
      documentTypes,
      count,
    };
  }

  async findOneByCode(code: string) {
    try {
      const foundDocType = await this.documentTypeRepository.findOne({
        where: { code },
      });

      if (!foundDocType)
        throw new NotFoundException(`The document type ${code} doesnt exists`);
      return foundDocType;
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async create(createDocumentTypeDto: CreateDocumentTypeDto) {
    try {
      const declarant = this.documentTypeRepository.create(
        createDocumentTypeDto,
      );
      return await this.documentTypeRepository.save(declarant);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }
}
