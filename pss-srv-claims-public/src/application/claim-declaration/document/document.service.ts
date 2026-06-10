import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { ClaimTypeEnum } from 'src/domain/claim-declaration/claim/enums/claim-type-enum';
import { DocumentType } from 'src/domain/claim-declaration/document/document-type.entity';
import { Document } from 'src/domain/claim-declaration/document/document.entity';
import { ThirdPartyInvolved } from 'src/domain/claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { QueryRunner, Repository } from 'typeorm';
import { ClaimDocumentDto } from '../claim/dto/documents-claim.dto';
import { DocumentTypeService } from '../document-type/document-type.service';
import { ThirdPartyInvolvedManagementService } from '../third-party-involved/third-party-involved-management.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { GetParamS3ObjectDto } from './dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from './dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from './dto/search.s3-object.dto';
import { S3Folders, S3Sites } from './enums/s3-folders.enum';
import { S3File } from './interfaces/files.interface';

@Injectable()
export class DocumentService extends BaseService<Document> {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,

    private readonly logger: LoggerService,
    private readonly commonDocsService: CommonDocsService,
    private readonly documentTypeService: DocumentTypeService,
    private readonly thirdPartyInvolvedManagementService: ThirdPartyInvolvedManagementService,
  ) {
    super(documentRepository);
  }

  async getBase64Object(filename: string) {
    return await this.commonDocsService.getObject({
      filename,
    });
  }

  async getBase64ObjectPSS(filename: string) {
    return await this.commonDocsService.getObjectFromPSSAnalysisFolder({
      filename,
      folder: S3Folders.CLAIM_ANALYSIS,
      subFolder: new Date().getFullYear().toString(),
    });
  }

  async create(createDocumentDto: CreateDocumentDto) {
    try {
      const createdDocument = this.documentRepository.create(createDocumentDto);
      return await this.documentRepository.save(createdDocument);
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.create ERROR`, error);
    }
  }

  async uploadBase64Files(
    body,
    { documentType, site }: PutParamS3ObjectDto,
    { filename, documentId }: SearchParamS3ObjectDto,
  ) {
    //Todo: refactor file extensión
    const _filename = `${filename}_${documentType}.${
      body.contentType.split('/')[1]
    }`;

    if (site === S3Sites.TEMP) {
      return await this.commonDocsService.uploadBase64File(body, site, {
        filename: _filename,
      });
    } else {
      const uploadedDoc = await this.commonDocsService.uploadBase64File(
        body,
        site,
        {
          subFolder: new Date().getFullYear().toString(),
          folder: S3Folders.CLAIM_ANALYSIS,
          filename: _filename,
        },
      );

      const foundDocument = await this.documentRepository.findOne({
        where: { id: documentId },
      });

      if (foundDocument) {
        foundDocument.filename = _filename;
        await this.documentRepository.save(foundDocument);
      }

      return uploadedDoc;
    }
  }

  async uploadFiles(
    files: Array<Express.Multer.File>,
    { documentType, site }: PutParamS3ObjectDto,
    { subFolder, filename }: SearchParamS3ObjectDto,
  ) {
    const docs = [];
    for (const [_, file] of files.entries()) {
      try {
        const defaultParams = {
          filename: file.originalname,
          folder: S3Folders.CLAIM_ANALYSIS,
          subFolder: subFolder || new Date().getFullYear().toString(),
        };

        const { ext } = this.destructureFilename(file.originalname);
        await this.documentTypeService.findOneByCode(documentType);

        if (site === S3Sites.TEMP) {
          file.originalname = `${filename}_${documentType}.${ext}`;

          delete defaultParams.folder;
          delete defaultParams.subFolder;
          await this.commonDocsService.uploadFiles([file], site);
        } else {
          await this.commonDocsService.uploadFiles([file], site, {
            folder: S3Folders.CLAIM_ANALYSIS,
            subFolder: subFolder || new Date().getFullYear().toString(),
          });
        }

        defaultParams.filename = `${filename}_${documentType}.${ext}`;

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

    return [docs[0]];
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
          subFolder: subFolder || new Date().getFullYear().toString(),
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
  async createDocumentsForClaim(
    claim: Claim,
    documents: ClaimDocumentDto[],
    queryRunner: QueryRunner,
  ) {
    const { vehicle, declarant } = claim;

    try {
      //Traer los tipos de documentos e iterarlos OK
      const { documentTypes } = await this.documentTypeService.findAll();

      for (const documentType of documentTypes) {
        const uploadedDoc = documents.find((doc) =>
          doc.documentType.includes(documentType.code),
        );

        //por cada iteración:
        //validar los cambios de claim y asignarle el state PDTE
        //buscar el archivo en la carpeta temporal para copiarlo en la deinitiva OK
        //agregarle al nombre el numero de siniestro: PATENTE_TIPODOC_NROSINIESTRO OK
        const foundFiles = await this.commonDocsService.searchOnTemporalFolder({
          keyword: `${vehicle.deviceId}_${declarant.customerIdentityNumber}_${documentType.code}`,
        });
        this.logger.customInfo('found files', foundFiles);

        console.log('validation', !!uploadedDoc?.filename);
        if (foundFiles.length > 0 && !!uploadedDoc?.filename) {
          this.logger.customInfo('uploadedDoc', uploadedDoc);
          const s3File = { filename: foundFiles[0].filename, documentType };
          await this.moveFromTemporalFolderAndSaveFile(
            claim,
            { ...s3File, description: uploadedDoc?.nombreTitulo || null },
            queryRunner,
          );
        } else {
          const createdDocument = this.documentRepository.create({
            filename: null,
            state: false,
            documentType,
            description: uploadedDoc?.nombreTitulo || '',
            claim,
          });

          const foundThirdPartyInvolved = await queryRunner.manager.findOne(
            ThirdPartyInvolved,
            {
              where: { id: claim.thirdPartyInvolved.id },
            },
          );

          await queryRunner.manager.transaction(async (entityManager) => {
            await entityManager.save(
              Document,
              await this.manageDocumentState(
                { ...claim, thirdPartyInvolved: foundThirdPartyInvolved },
                createdDocument,
                documentType,
              ),
            );
          });
        }
        this.removeFilesFromTemporalFolder(foundFiles);
      }
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `${this.getNamespace()}.createDocumentsForClaim ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async removeFilesFromTemporalFolder(foundFiles: any[]) {
    for (const { filename } of foundFiles) {
      if (filename)
        await this.commonDocsService.removeFromTemporalFolder({
          key: filename,
        });
    }
  }

  async manageDocumentState(
    { claimCause, thirdPartyInvolved, hasAPoliceReport, policeReport }: any,
    createdDocument: Document,
    documentType: DocumentType,
  ) {
    //Opcionales para todo tipo de siniestros
    if (documentType.code.includes('DOCA')) {
      createdDocument.state = true;
      createdDocument.required = false;
    }

    if (documentType.code.includes('FDVP')) {
      createdDocument.required = false;
    }

    if (documentType.code.includes('FDV3')) {
      createdDocument.required = false;
    }

    //Obligatorios en todos los tipos de siniestro
    if (documentType.code === 'LIC') createdDocument.state = true;
    if (documentType.code === 'DOCID') createdDocument.state = true;

    if (
      documentType?.code === 'FDF' &&
      !hasAPoliceReport &&
      claimCause?.claimType?.name !== ClaimTypeEnum.CARJACKING &&
      !claimCause?.name?.toLowerCase().includes('actos maliciosos') &&
      !policeReport?.InjuriesOcurred &&
      !policeReport?.hasACourtDate &&
      !policeReport?.hasARetainedLicense
    ) {
      createdDocument.state = true;
    }

    //Obligatorios en tipo de sniestro DAÑO - SOLO DAÑOS A TERCEROS y además declare si en AUTOS Y/O OTROS BIENES INVOLUCRADOS
    if (
      (claimCause?.claimType.name === ClaimTypeEnum.DAMAGE_TO_THIRD_PARTIES ||
        claimCause?.claimType.name === ClaimTypeEnum.DAMAGE) &&
      thirdPartyInvolved?.propertyInvolved &&
      documentType?.code === 'CRQ'
    ) {
      createdDocument.state = true;
    }

    //"ROBO" en el campo "TIPO DE SINIESTRO" y además declare “ROBO RECUPERADO O ROBO NO RECUPERADO”
    if (
      documentType.code === 'CROB' &&
      claimCause?.claimType?.name === ClaimTypeEnum.CARJACKING &&
      (claimCause?.name?.toLowerCase() ===
        'robo habido (vehículo encontrado)' ||
        claimCause?.name?.toLowerCase() ===
          'robo no habido (vehículo no encontrado)')
    ) {
      createdDocument.state = true;
    }

    // SOLAMENTE CUANDO EL CLIENTE DECLARE "SI" se le realizó alcoholemia EN LA SECCIÓN "ANTECEDENTES DEL SINIESTRO
    if (documentType.code === 'ALC' && policeReport?.alcoholTestConducted) {
      createdDocument.state = true;
    }

    //SOLAMENTE CUANDO EL CLIENTE DECLARE "SI" tiene parte policial EN EL PASO 3 "ANTECEDENTES DEL SINIESTRO
    const isPTPDocument = documentType?.code === 'PTP';

    if (
      (isPTPDocument && hasAPoliceReport) ||
      (isPTPDocument &&
        claimCause?.claimType.name === ClaimTypeEnum.CARJACKING) ||
      (isPTPDocument &&
        claimCause?.name?.toLowerCase().includes('actos maliciosos')) ||
      (isPTPDocument && policeReport?.InjuriesOcurred) ||
      (isPTPDocument && policeReport?.hasACourtDate) ||
      (isPTPDocument && policeReport?.hasARetainedLicense)
    ) {
      createdDocument.state = true;
    }

    // Obligatorio para todos los siniestros. Menos, cuando el cliente declara "ROBO" en el campo "TIPO DE SINIESTRO" y además declara "ROBO NO RECUPERADO" en el campo "CAUSA DEL SINIESTRO" en la sección "Descripción del accidente"
    if (
      (documentType.code.includes('FDVP') &&
        claimCause?.claimType?.name === ClaimTypeEnum.DAMAGE) ||
      (documentType.code.includes('FDVP') &&
        claimCause?.claimType?.name === ClaimTypeEnum.CARJACKING &&
        claimCause?.name
          ?.toLowerCase()
          .includes('robo habido (vehículo encontrado)'))
    ) {
      createdDocument.state = true;
      documentType.code === 'FDVP1'
        ? (createdDocument.required = true)
        : (createdDocument.required = false);
    }

    //Estas fotos aplicarán y serán obligatorias solamente cuando el cliente declare "SI" en el campo "AUTOS Y/O OTROS BIENES INVOLUCRADOS" y además declare "SI" en el campo "TIENE INFORMACIÓN DEL TERCERO" ambos de la sección "Terceros involucrados" (
    if (
      (documentType.code.includes('FDV3') &&
        claimCause?.claimType?.name ===
          ClaimTypeEnum.DAMAGE_TO_THIRD_PARTIES) ||
      (documentType.code.includes('FDV3') &&
        claimCause?.claimType?.name === ClaimTypeEnum.DAMAGE &&
        thirdPartyInvolved?.propertyInvolved &&
        thirdPartyInvolved?.thirdPartyInformationAvailable)
    ) {
      createdDocument.state = true;
      documentType.code === 'FDV31'
        ? (createdDocument.required = true)
        : (createdDocument.required = false);
    }

    return createdDocument;
  }

  async createAllDocumentsForClaim(claim: Claim) {
    try {
      const { documentTypes } = await this.documentTypeService.findAll();
      for (const documentType of documentTypes) {
        await this.documentRepository.save({
          filename: null,
          state: true,
          documentType,
          claim,
        });
      }
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `${this.getNamespace()}.createDocumentsForClaim ERROR`,
        error,
      );
    }
  }

  async moveFromTemporalFolderAndSaveFile(
    claim: Claim,
    { filename, documentType, description }: S3File,
    queryRunner: QueryRunner,
  ) {
    const { shortId } = claim;

    const [documentName, ext] = filename.split('.');
    const newFilename = `${documentName}_${shortId}.${ext}`;
    await this.commonDocsService.copyFileFromTemporalFolder(
      {
        site: S3Sites.PSS,
        key: newFilename,
      },
      {
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: new Date().getFullYear().toString(),
        filename,
      },
    );

    const createdDocument = this.documentRepository.create({
      filename: newFilename,
      state: true,
      required:
        documentType.code.includes('FDV') || documentType.code.includes('DOCA')
          ? false
          : true,
      documentType,
      description,
      claim,
    });
    await queryRunner.manager.transaction(async (entityManager) => {
      await entityManager.save(
        Document,
        await this.manageDocumentState(claim, createdDocument, documentType),
      );
    });
  }

  private destructureFilename(filename: string) {
    const splitFileName = filename.split('.');

    if (splitFileName.length === 0)
      throw new BadRequestException('Invalid filename format');

    const ext = splitFileName.pop();
    const baseFilename = splitFileName.join('.');

    return {
      filename: baseFilename,
      ext: ext,
    };
  }
}
