import {
  HttpException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  S3Folders,
  S3Sites,
} from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { Document } from 'src/domain/legacy-claim-declaration/document/document.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { UserDto } from 'src/infraestructure/common/dto/user.dto';
import { RolesEnum } from 'src/infraestructure/common/enums/rol-type.enum';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto-js/crypto-js.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { ClaimBlogService } from '../../blog/claim-blog.service';
import { ClaimMailerService } from '../../mailer/claim-mailer.service';
import { PublicDocumentQueryDto } from '../dto/document/get.query-public-document.dto';
import { PutDocumentEntityDto } from '../dto/document/put.document-entity.dto';
import {
  GetDocumentByCodeDto,
  GetDocumentByFilenameDto,
} from '../dto/get.document-by-code.dto';
import { GetDocumentDto } from '../dto/get.document.dto';
import { PutDocumentDto } from '../dto/put.document.dto';
import { ClaimFindService } from './claim-find.service';
import { ClaimManageService } from './claim-manage.service';

@Injectable()
export class DocumentManageService extends BaseService<Document> {
  private readonly now = new Date();
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,

    private readonly logger: LoggerService,
    private readonly commonDocsService: CommonDocsService,
    private readonly claimManageService: ClaimManageService,
    private readonly claimFindService: ClaimFindService,
    private readonly claimBlogService: ClaimBlogService,
    private readonly cryptoJsService: CryptoJsService,
    private readonly claimMailerService: ClaimMailerService,
  ) {
    super(documentRepository);
  }

  async update(
    id: string,
    updateDocumentDto: PutDocumentEntityDto,
    { userId, role }: UserDto,
  ) {
    try {
      const existingRecord = await this.documentRepository.findOne({
        where: { id },
        relations: ['claim'],
      });

      if (!existingRecord) {
        throw new NotFoundException(`Document with ID "${id}" not found.`);
      }

      await this.claimFindService.isValidPermissionToManageClaim({
        id: existingRecord.claim.id,
        role,
        userId,
      });

      existingRecord.description =
        updateDocumentDto?.description || existingRecord.description;
      existingRecord.state =
        typeof updateDocumentDto?.state === 'boolean'
          ? updateDocumentDto?.state
          : existingRecord.state;

      if (!updateDocumentDto?.filename || updateDocumentDto.filename === '') {
        existingRecord.filename = null;
      } else {
        existingRecord.filename = updateDocumentDto.filename;
      }

      const updatedADocument = await this.documentRepository.save(
        existingRecord,
      );

      // save in blog when a file is deleted
      if (updatedADocument.filename === null && userId) {
        let observation = `<b>"ADJUNTAR DOCUMENTOS":</b><br/>`;
        observation += `eliminando '${existingRecord.description}'`;
        await this.claimBlogService.systemSaveGeneral({
          claimId: existingRecord.claim.id,
          userId,
          observation,
        });
      } else {
        // Save in blog when a document is an aditional document
        let observation = `<b>ADJUNTAR DOCUMENTOS:</b><br/>`;
        observation += `agregando 'Documento adicional' con el nombre '${updatedADocument.description}'`;
        await this.claimBlogService.systemSaveGeneral({
          claimId: existingRecord.claim.id,
          userId,
          observation,
        });
      }

      this.logger.customInfo(`${this.getNamespace()}.update`, {
        updated: updatedADocument,
      });
      return updatedADocument;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async publicUpdate(id: string, updateDocumentDto: PutDocumentEntityDto) {
    try {
      const existingRecord = await this.documentRepository.findOne({
        where: { id },
        relations: ['claim'],
      });

      if (!existingRecord) {
        throw new NotFoundException(`Document with ID "${id}" not found.`);
      }

      existingRecord.filename = updateDocumentDto?.filename;
      existingRecord.description = updateDocumentDto?.description;

      const updatedADocument = await this.documentRepository.save(
        existingRecord,
      );

      this.logger.customInfo(`${this.getNamespace()}.update`, {
        updated: updatedADocument,
      });
      return updatedADocument;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async getUrl(
    { site = S3Sites.PSS, documentId }: GetDocumentDto, // { filename, year }: GetDocumentDto,
  ) {
    const { createdAt, filename } = await this.findDocument(documentId);
    return await this.commonDocsService.getPresignedUrl(
      { site },
      {
        filename,
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      },
    );
  }

  async getPublicUrl(
    { site = S3Sites.PSS }: GetDocumentDto,
    { accessKey }: PublicDocumentQueryDto,
  ) {
    const documentId = this.cryptoJsService.decryptAndDecodeObject(accessKey);

    const { createdAt, filename } = await this.findDocument(documentId);

    return await this.commonDocsService.getPresignedUrl(
      { site },
      {
        filename,
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      },
    );
  }

  async uploadFiles(
    files: Array<Express.Multer.File>,
    { site, documentId }: PutDocumentDto,
    { userId, role }: UserDto,
    force?: boolean,
  ) {
    const docs = [];
    let savedInBlog = false;

    for (const file of files) {
      try {
        const { createdAt, description, documentType, claim, required } =
          await this.findDocument(documentId);

        if (!force) {
          await this.claimFindService.isValidPermissionToManageClaim({
            id: claim.id,
            role,
            userId,
          });
        }

        const ext = file.mimetype?.split('/').pop();
        const filename = `${claim.vehicle.deviceId}_${documentType.code}_${claim.shortId}.${ext}`;

        const defaultParams = {
          filename,
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: createdAt.getFullYear().toString(),
        };

        file.originalname = filename;
        await this.commonDocsService.uploadFiles([file], site, {
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: createdAt.getFullYear().toString(),
        });

        const { url, filename: newFilename } =
          await this.commonDocsService.getPresignedUrl(
            {
              site,
            },
            {
              ...defaultParams,
            },
          );

        docs.push({
          documentType: documentType.code,
          filename: newFilename,
          url,
        });

        await this.documentRepository.update(documentId, {
          filename: newFilename,
        });

        if (required) {
          await this.claimManageService.updateLastDocumentDate(claim.id);
        }

        if (!documentType.code?.includes('DOCA') && !savedInBlog && userId) {
          let observation = `<b>ADJUNTAR DOCUMENTOS:</b><br/>`;
          observation += `agregando '${description}'`;
          await this.claimBlogService.systemSaveGeneral({
            claimId: claim.id,
            userId,
            observation,
          });
          savedInBlog = true;
        }

        this.claimMailerService
          .claimFollowingmail(claim.id)
          .then(() =>
            this.logger.customInfo(`${this.getNamespace()}.uploadFiles`, {
              message: `Correo de seguimiento enviado para siniestro ${claim?.shortId}`,
            }),
          )
          .catch((error) =>
            this.logger.customError(`${this.getNamespace()}.uploadFiles`, {
              message: `Error al enviar correo de seguimiento para siniestro ${claim?.shortId}`,
              error,
            }),
          );
      } catch (error) {
        this.logger.customError(
          `${this.getNamespace()}.uploadFiles ERROR`,
          error,
        );
        if (error instanceof HttpException) throw error;
      }
    }

    return docs;
  }

  async getFileByCode({ claimId, code }: GetDocumentByCodeDto) {
    try {
      const { documents } = await this.claimFindService.findOne(claimId);
      const foundDocument = documents.find(
        (doc) => doc.documentType.code === code,
      );

      if (!foundDocument)
        throw new NotFoundException('The document doesnt exists');

      return foundDocument;
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.updateFilesByCode ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async getBase64DocumentByClaimId({
    documentId,
    claimId,
  }: GetDocumentByFilenameDto) {
    try {
      const { documents, createdAt } = await this.claimFindService.findOne(
        claimId,
      );
      const foundDocument = documents.find((doc) => doc.id === documentId);

      if (!foundDocument)
        throw new NotFoundException('The document doesnt exists');

      return await this.commonDocsService.getObject({
        filename: foundDocument?.filename,
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      });
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.updateFilesByCode ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async updateFile(
    files: Array<Express.Multer.File>,
    { site, documentId }: PutDocumentDto,
  ) {
    const docs = [];
    try {
      const { filename, createdAt, claim, required } = await this.findDocument(
        documentId,
      );

      const [file] = files;
      file.originalname = filename;
      await this.commonDocsService.uploadFiles([file], site, {
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      });

      const { url, filename: newFilename } =
        await this.commonDocsService.getPresignedUrl(
          {
            site,
          },
          {
            filename,
            folder: S3Folders.CLAIM_ANALYSIS,
            subFolder: createdAt.getFullYear().toString(),
          },
        );

      docs.push({
        documentType: filename?.split('_')[1],
        filename: newFilename,
        url,
      });

      this.claimMailerService
        .claimFollowingmail(claim.id)
        .then(() =>
          this.logger.customInfo(`${this.getNamespace()}.updateFile`, {
            message: `Correo de seguimiento enviado para siniestro ${claim?.shortId}`,
          }),
        )
        .catch((error) =>
          this.logger.customError(`${this.getNamespace()}.updateFile`, {
            message: `Error al enviar correo de seguimiento para siniestro ${claim?.shortId}`,
            error,
          }),
        );

      if (required) {
        await this.claimManageService.updateLastDocumentDate(claim.id);
      }
      return docs;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.updateFile ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async findDocumentsByClaimId(filename: string) {
    try {
      const partial = filename?.split('.')[0];
      console.log(partial?.split('_').pop());
      const { documents } = await this.claimManageService.findByShortId(
        partial?.split('_').pop(),
      );

      for (const doc of documents) {
        console.log(filename, doc.filename);
        if (!doc.filename.includes(filename))
          throw new NotFoundException(
            'The document you want to update does not exist',
          );
      }
      return true;
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.findDocumentsByClaimId ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async findDocument(id: string) {
    try {
      const foundDocument = await this.documentRepository.findOne({
        where: { id, state: true },
        relations: ['claim.vehicle', 'documentType', 'claim.documents'],
      });

      if (!foundDocument)
        throw new NotFoundException('The document doesnt exist');

      return foundDocument;
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.updateFile ERROR`, error);
      if (error instanceof HttpException) throw error;
    }
  }

  async toggleByDocumentId(documentId: string, { userId, role }: UserDto) {
    try {
      if (role !== RolesEnum.PSS_ADMIN)
        throw new UnauthorizedException(
          'Your user does not have the necessary privileges to perform this action',
        );

      const foundDocument = await this.findDocument(documentId);
      const beforeRequired = foundDocument.required
        ? 'obligatorio'
        : 'opcional';
      const currentRequired = !foundDocument.required
        ? 'obligatorio'
        : 'opcional';

      foundDocument.required = !foundDocument.required;

      let observation = `<b>"ADJUNTAR DOCUMENTOS":</b><br/>`;
      observation += `'${foundDocument.description}' de ${beforeRequired} a ${currentRequired}`;
      await this.claimBlogService.systemSaveGeneral({
        claimId: foundDocument.claim.id,
        userId,
        observation,
      });
      await this.documentRepository.save(foundDocument);
      return { id: foundDocument.id };
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `${this.getNamespace()}.toggleByDocumentId ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async downloadAnexoA(claimId: string) {
    try {
      const validStates = [ClaimStatusEnum.JOINED, ClaimStatusEnum.IN_PROGRESS];
      const { id, shortId, createdAt, vehicle, declarant, claimStatus } =
        await this.claimFindService.findOne(claimId);
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;

      await this.claimMailerService.buildAnexoDocument({
        claimId: id,
        docs: true,
        build: validStates.includes(claimStatus.name) ? true : false,
      });

      const { url } = await this.commonDocsService.getPresignedUrl(
        {
          site: S3Sites.PSS,
        },
        {
          filename,
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: createdAt.getFullYear().toString(),
        },
      );
      return { url };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
    }
  }

  async downloadAnexoAsync(claimId: string) {
    try {
      const validStates = [ClaimStatusEnum.JOINED, ClaimStatusEnum.IN_PROGRESS];
      const { id, shortId, createdAt, vehicle, declarant, claimStatus } =
        await this.claimFindService.findOne(claimId);
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_CLI_${shortId}.pdf`;
      let status = 'IN_PROGRESS';

      try {
        await this.claimMailerService.buildAnexoDocument({
          claimId: id,
          docs: true,
          build: validStates.includes(claimStatus.name) ? true : false,
        });

        const { url } = await this.commonDocsService.getPresignedUrl(
          {
            site: S3Sites.PSS,
          },
          {
            filename,
            folder: S3Folders.CLAIM_ANALYSIS,
            subFolder: createdAt.getFullYear().toString(),
          },
        );

        status = 'READY';

        return { url, status };
      } catch (error) {
        const pdfBuffer = await this.claimMailerService.buildAnexoDocument({
          claimId: id,
          docs: true,
          build: validStates.includes(claimStatus.name) ? true : false,
        });

        if (!pdfBuffer) throw new NotFoundException('Not found document');

        return { url: null, status };
      }
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
    }
  }

  async getAnexoAUrl({ accessKey, type }: PublicDocumentQueryDto) {
    const claimId = this.cryptoJsService.decryptAndDecodeObject(accessKey);
    const { createdAt, vehicle, declarant, shortId } =
      await this.claimFindService.findOneWithAllProps(claimId);
    const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_${type}_${shortId}.pdf`;

    return await this.commonDocsService.getPresignedUrl(
      { site: S3Sites.PSS },
      {
        filename,
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      },
    );
  }
}
