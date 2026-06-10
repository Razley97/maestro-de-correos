import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimTypeEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-type-enum';
import { DocumentType } from 'src/domain/legacy-claim-declaration/document/document-type.entity';
import { Document } from 'src/domain/legacy-claim-declaration/document/document.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { DocumentTypeService } from '../document-type/document-type.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { GetParamS3ObjectDto } from './dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from './dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from './dto/search.s3-object.dto';
import { S3Folders, S3Sites } from './enums/s3-folders.enum';
import { S3File } from './interfaces/files.interface';

@Injectable()
export class DocumentService extends BaseService<Document> {
  private readonly now = new Date();
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,

    private readonly logger: LoggerService,
    private readonly commonDocsService: CommonDocsService,
    private readonly documentTypeService: DocumentTypeService,
  ) {
    super(documentRepository);
  }

  async create(createDocumentDto: CreateDocumentDto) {
    try {
      const createdDocument = this.documentRepository.create(createDocumentDto);
      return await this.documentRepository.save(createdDocument);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }

  async uploadFiles(
    files: Array<Express.Multer.File>,
    { documentType, site }: PutParamS3ObjectDto,
    { subFolder, filename }: SearchParamS3ObjectDto,
  ) {
    const docs = [];
    for (const [index, file] of files.entries()) {
      try {
        const defaultParams = {
          filename: file.originalname,
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: subFolder || this.now.getFullYear().toString(),
        };

        const { ext } = this.destructureFilename(file.originalname);
        await this.documentTypeService.findOneByCode(documentType);

        if (site === S3Sites.TEMP) {
          file.originalname = `${filename}_${documentType}.${ext}`;
          if (documentType === 'FDV3' || documentType === 'DOCA') {
            file.originalname = `${filename}_${documentType}${
              index + 1
            }.${ext}`;
          }
          delete defaultParams.folder;
          delete defaultParams.subFolder;
          await this.commonDocsService.uploadFiles([file], site);
        } else {
          await this.commonDocsService.uploadFiles([file], site, {
            folder: S3Folders.CLAIM_ANALYSIS,
            subFolder: subFolder || this.now.getFullYear().toString(),
          });
        }

        defaultParams.filename = `${filename}_${documentType}.${ext}`;
        if (documentType === 'FDV3' || documentType === 'DOCA') {
          defaultParams.filename = `${filename}_${documentType}${
            index + 1
          }.${ext}`;
        }
        const { url, filename: newFilename } =
          await this.commonDocsService.getPresignedUrl(
            {
              site,
            },
            {
              ...defaultParams,
            },
          );

        docs.push({ documentType, filename: newFilename, url });
      } catch (error) {
        this.logger.customError(
          `${this.getNamespace()}.uploadFiles ERROR`,
          error,
        );
        if (error instanceof HttpException) throw error;
      }
    }
    return documentType === 'FDV3' || documentType === 'DOCA'
      ? docs
      : [docs[0]];
  }

  async getTemporalFileUrl(
    { site }: GetParamS3ObjectDto,
    { filename, subFolder }: SearchParamS3ObjectDto,
  ) {
    if (site === S3Sites.PSS) {
      return await this.commonDocsService.getPresignedUrl(
        { site },
        {
          filename,
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: subFolder || this.now.getFullYear().toString(),
        },
      );
    }

    if (site === S3Sites.TEMP) {
      return await this.commonDocsService.getPresignedUrl(
        { site },
        {
          filename,
        },
      );
    }
  }

  async search(searchParamS3ObjectDto: SearchParamS3ObjectDto) {
    return await this.commonDocsService.searchOnTemporalFolder(
      searchParamS3ObjectDto,
    );
  }

  //TODO: Crear en el dominio
  async createDocumentsForClaim(claim: Claim, queryRunner: QueryRunner) {
    const { vehicle, declarant } = claim;

    try {
      //Traer los tipos de documentos e iterarlos OK
      const { documentTypes } = await this.documentTypeService.findAll();

      for (const documentType of documentTypes) {
        //por cada iteración:
        //validar los cambios de claim y asignarle el state PDTE
        //buscar el archivo en la carpeta temporal para copiarlo en la deinitiva OK
        //agregarle al nombre el numero de siniestro: PATENTE_TIPODOC_NROSINIESTRO OK
        const foundFiles = await this.commonDocsService.searchOnTemporalFolder({
          keyword: `${vehicle.deviceId}_${declarant.customerIdentityNumber}_${documentType.code}`,
        });
        if (
          foundFiles.length > 1 &&
          (documentType.code === 'FDV3' || documentType.code === 'DOCA')
        ) {
          for (const { filename } of foundFiles) {
            const s3File = { filename, documentType };
            await this.moveFromTemporalFolderAndSaveFile(
              claim,
              s3File,
              queryRunner,
            );
          }
        } else if (foundFiles.length > 0 && foundFiles.length <= 1) {
          const s3File = { filename: foundFiles[0].filename, documentType };
          await this.moveFromTemporalFolderAndSaveFile(
            claim,
            s3File,
            queryRunner,
          );
        } else {
          const createdDocument = this.documentRepository.create({
            filename: null,
            state: false,
            documentType,
            claim,
          });
          await queryRunner.manager.transaction(async (entityManager) => {
            await entityManager.save(
              Document,
              this.manageDocumentState(claim, createdDocument, documentType),
            );
          });
        }
      }
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createDocumentsForClaim ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  manageDocumentState(
    { claimCause, thirdPartyInvolved, hasAPoliceReport, policeReport }: Claim,
    createdDocument: Document,
    documentType: DocumentType,
  ) {
    //Opcionales para todo tipo de siniestros
    if (documentType.code === 'DOCA') {
      createdDocument.state = true;
      createdDocument.required = false;
    }

    //Obligatorios en todos los tipos de siniestro
    if (documentType.code === 'LIC') createdDocument.state = true;
    if (documentType.code === 'DOCID') createdDocument.state = true;
    if (documentType.code === 'FDF') createdDocument.state = true;

    //Obligatorios en tipo de sniestro DAÑO - SOLO DAÑOS A TERCEROS y además declare si en AUTOS Y/O OTROS BIENES INVOLUCRADOS
    if (
      (documentType.code === 'CRQ' &&
        claimCause.claimType.name === ClaimTypeEnum.DAMAGE &&
        thirdPartyInvolved.propertyInvolved) ||
      (documentType.code === 'CRQ' &&
        // claim.claimType === ClaimTypeEnum.DAMAGE_TO_THIRD_PARTIES &&
        thirdPartyInvolved.propertyInvolved)
    ) {
      createdDocument.state = true;
    }

    //"ROBO" en el campo "TIPO DE SINIESTRO" y además declare “ROBO RECUPERADO O ROBO NO RECUPERADO”
    if (
      documentType.code === 'CROB' &&
      claimCause.claimType.name === ClaimTypeEnum.CARJACKING &&
      (claimCause.name === 'robo habido (vehículo encontrado)' ||
        claimCause.name === 'robo no habido (vehículo no encontrado)')
    ) {
      createdDocument.state = true;
    }

    // SOLAMENTE CUANDO EL CLIENTE DECLARE "SI" se le realizó alcoholemia EN LA SECCIÓN "ANTECEDENTES DEL SINIESTRO
    if (documentType.code === 'ALC' && policeReport?.alcoholTestConducted) {
      createdDocument.state = true;
    }

    //SOLAMENTE CUANDO EL CLIENTE DECLARE "SI" tiene parte policial EN EL PASO 3 "ANTECEDENTES DEL SINIESTRO
    if (documentType.code === 'PTP' && hasAPoliceReport) {
      createdDocument.state = true;
    }

    // Obligatorio para todos los siniestros. Menos, cuando el cliente declara "ROBO" en el campo "TIPO DE SINIESTRO" y además declara "ROBO NO RECUPERADO" en el campo "CAUSA DEL SINIESTRO" en la sección "Descripción del accidente"
    if (
      documentType.code === 'FDVP' &&
      claimCause.claimType.name === ClaimTypeEnum.CARJACKING &&
      claimCause.name === 'robo no habido (vehículo no encontrado)'
    ) {
      createdDocument.required = false;
    }

    //Estas fotos aplicarán y serán obligatorias solamente cuando el cliente declare "SI" en el campo "AUTOS Y/O OTROS BIENES INVOLUCRADOS" y además declare "SI" en el campo "TIENE INFORMACIÓN DEL TERCERO" ambos de la sección "Terceros involucrados" (
    if (
      documentType.code === 'FDV3' &&
      thirdPartyInvolved.propertyInvolved &&
      thirdPartyInvolved.thirdPartyInvolvedInformation
    ) {
      createdDocument.state = true;
    }

    return createdDocument;
  }

  async createAllDocumentsForClaim(claim: Claim) {
    try {
      const { documentTypes } = await this.documentTypeService.findAll();
      for (const documentType of documentTypes) {
        await this.documentRepository.save({
          filename: null,
          state: false,
          documentType,
          claim,
        });
      }
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createDocumentsForClaim ERROR`,
        error,
      );
    }
  }

  async moveFromTemporalFolderAndSaveFile(
    claim: Claim,
    { filename, documentType }: S3File,
    queryRunner: QueryRunner,
  ) {
    const { id } = claim;
    const shortId = `${id.substring(0, 4)}${id.slice(-4)}`.toUpperCase();
    const [documentName, ext] = filename?.split('.');
    const newFilename = `${documentName}_${shortId}.${ext}`;
    await this.commonDocsService.copyFileFromTemporalFolder(
      {
        site: S3Sites.PSS,
        key: newFilename,
      },
      {
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: this.now.getFullYear().toString(),
        filename,
      },
    );

    const createdDocument = this.documentRepository.create({
      filename: newFilename,
      state: true,
      required:
        documentType.code === 'FDV3' || documentType.code === 'DOCA'
          ? false
          : true,
      documentType,
      claim,
    });
    await queryRunner.manager.transaction(async (entityManager) => {
      await entityManager.save(
        Document,
        this.manageDocumentState(claim, createdDocument, documentType),
      );
    });
  }

  private destructureFilename(filename: string) {
    const splitFileName = filename.split('.');

    if (
      splitFileName.length !== 2 ||
      filename.indexOf('.') === 0 ||
      filename.indexOf('.') === filename.length - 1
    ) {
      throw new BadRequestException('Invalid filename format');
    }

    return {
      filename: splitFileName[0],
      ext: splitFileName[1],
    };
  }
}
