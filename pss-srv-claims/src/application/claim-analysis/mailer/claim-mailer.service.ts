import {
  BadRequestException,
  HttpException,
  Injectable,
  NotAcceptableException,
} from '@nestjs/common';
import { DateTime } from 'luxon';
import moment from 'moment';
import {
  S3Folders,
  S3Sites,
} from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { CommonDocsService } from 'src/infraestructure/external-services/common-docs-service/common-docs.service';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { CryptoJsService } from 'src/infraestructure/external-services/crypto-js/crypto-js.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { PdfKitService } from '../../../infraestructure/external-services/pdfkit/pdfkit.service';
import { ClaimWarrantyEnum } from '../dashboard/enums/claim-analysis.enum';
import { ClaimFindService } from '../manage/services/claim-find.service';
import { GeneralManagementService } from '../manage/services/general-management.service';
import { SendPreventiveMailDto } from './dto/send-preventive-mail.dto';
@Injectable()
export class ClaimMailerService {
  private readonly mailSender = process.env.PSS_MAIL_SENDER;

  constructor(
    private readonly claimFindService: ClaimFindService,
    private readonly commonMailerService: CommonMailerService,
    private readonly commonDocsService: CommonDocsService,
    private readonly generalManagementService: GeneralManagementService,
    private readonly logger: LoggerService,
    private readonly pdfKitService: PdfKitService,
    private cryptoJsService: CryptoJsService,
  ) {}

  async sendClaimDeclarationMail(claimId: string) {
    try {
      const validStates = [ClaimStatusEnum.JOINED, ClaimStatusEnum.IN_PROGRESS];

      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        declarant,
        driver,
        claimDate,
        claimTime,
        vehicle,
        shortId,
        documents,
        serviceOrder,
        claimStatus,
      } = foundClaim;

      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;
      await this.buildAnexoDocument({
        claimId: id,
        build: validStates.includes(claimStatus.name) ? true : false,
        docs: true,
      });

      let template = 'claim-declaration';
      const requiredDocuments = documents.filter(
        (doc) => doc.state && doc.filename === null && doc.required,
      );
      let subject = `Seguimiento de Declaración de Siniestro ID ${shortId} / ${vehicle?.deviceId}`;
      if (requiredDocuments?.length) {
        subject = `Adjuntar Documentos en Siniestro ID ${shortId} / ${vehicle?.deviceId}`;
        template = 'claim-declaration-with-missing-docs';
      }

      await this.commonMailerService.sendMail({
        template,
        from: this.mailSender,
        to: [
          ...declarant?.emails,
          ...driver?.emails,
          process.env.NODE_ENV === 'PROD'
            ? serviceOrder.contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
        ]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject,
        context: {
          declarantName: declarant.declarantFullName,
          deviceId: vehicle.deviceId,
          shortId,
          claimDate: moment(claimDate).format('DD/MM/YYYY'),
          claimHour: claimTime,
          documents: requiredDocuments,
          redirectUrl: `${process.env.REDIRECT_TRACKING_URL}?token=${shortId}`,
          anexoaUrl: `${
            process.env.PUBLIC_ANEXOA_URL
          }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
            id,
          )}&type=ANXA_CLI`,
          filename,
        },
      });

      this.logger.customInfo(
        `El correo de la declaración ha sido enviado para siniestro: ${shortId}`,
        {
          shortId,
        },
      );
      return { shortId };
    } catch (error) {
      console.log(error);
      this.logger.customError(`ClaimMailerService.sendClaimDeclarationMail`, {
        error: error?.response?.data || error?.message,
      });
    }
  }

  async sendPreventive1Mail(claimId: string) {
    try {
      const validStates = [ClaimStatusEnum.JOINED, ClaimStatusEnum.IN_PROGRESS];
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        serviceOrder,
        shortId,
        generalManagement,
        vehicle,
        declarant,
        claimStatus,
      } = foundClaim;

      if (!serviceOrder?.osId && !serviceOrder?.claimWarranty)
        throw new BadRequestException(
          'The preventive1 email required osId and claimWarranty properties',
        );

      const subject = this.generateSubjectByClaim(foundClaim);

      if (subject) {
        const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXB_${shortId}.pdf`;

        await this.buildAnexoDocument({
          claimId: id,
          docs: false,
          build: validStates.includes(claimStatus.name) ? true : false,
        });

        const result = await this.commonMailerService.sendMail({
          template: 'preventive-1',
          from: this.mailSender,
          to: [process.env.PSS_PREVENTIVE_EMAILS_1 || '']
            .filter((value, index, self) => self.indexOf(value) === index)
            .join(','),
          bcc: process.env.PSS_BCC_EMAILS,
          subject,
          context: {
            anexoaUrl: `${
              process.env.PUBLIC_ANEXOA_URL
            }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
              id,
            )}&type=ANXB`,
            filename,
          },
        });

        await this.generalManagementService.putDatePreventive1Date(
          generalManagement.id,
        );

        return result;
      }
    } catch (error) {
      console.log(error);
      this.logger.customError(`ClaimMailerService.sendPreventive1Mail`, {
        error: error?.response?.data || error?.message,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async sendPreventive2(claimId: string, force?: boolean) {
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        generalManagement,
        documents,
        shortId,
        declarant,
        driver,
        vehicle,
        claimDate,
        serviceOrder,
      } = foundClaim;
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;

      for (const document of documents) {
        if (document.state && !document.filename && document.required)
          throw new BadRequestException(
            'The preventive 2 email required all documents upload',
          );
      }

      const subject = this.generateSubjectByClaim(foundClaim);

      if (subject) {
        await this.buildAnexoDocument({
          claimId: id,
          build: force ? true : false,
          docs: true,
          excludes: ['CROB', 'CRQ'],
        });
      } else {
        await this.buildAnexoDocument({
          claimId: id,
          docs: true,
          build: true,
          excludes: null,
        });
      }

      this.logger.customInfo('ANEXO A DATA', foundClaim);

      if (subject) {
        await this.commonMailerService.sendMail({
          template: 'preventive-2-with-links',
          from: this.mailSender,
          to: [
            process.env.PSS_PREVENTIVE_EMAILS_2 || '',
            ...(serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RGT
              ? [
                  process.env.PSS_PREVENTIVE_EMAILS_3,
                  process.env.PSS_DP_RGT_EMAILS,
                ]
              : []),
          ]
            // Convertir cualquier cadena de múltiples correos en elementos individuales
            .flatMap((email) => email.split(','))
            // Eliminar correos vacíos y espacios extra
            .filter((email) => email.trim() !== '')
            // Filtrar correos únicos
            .filter((email, index, self) => self.indexOf(email) === index)
            // Unir de nuevo en una cadena separada por comas
            .join(','),
          bcc: process.env.PSS_BCC_EMAILS,
          subject: `${subject} / SIN CIA ${
            serviceOrder?.insuranceCompanyClaimId || ''
          }`,
          context: {
            anexoaUrl: `${
              process.env.PUBLIC_ANEXOA_URL
            }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
              id,
            )}&type=ANXA`,
            filename,
          },
        });
      }

      await this.generalManagementService.putDatePreventive2Date(
        generalManagement.id,
      );

      return await this.commonMailerService.sendMail({
        template: 'claim-inner',
        from: this.mailSender,
        to: [...declarant?.emails, ...driver?.emails]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject: `Seguimiento de siniestro ID ${shortId} - ${vehicle.deviceId}`,
        context: {
          declarantName: declarant.declarantFullName,
          devicecId: vehicle.deviceId,
          shortId,
          claimDate,
          anexoaUrl: `${
            process.env.PUBLIC_ANEXOA_URL
          }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
            id,
          )}&type=ANXA_CLI`,
          filename,
        },
      });
    } catch (error) {
      console.log(error);
      this.logger.customError(`ClaimDeclarationMailerService.sendPreventive2`, {
        error: error?.response?.data || error?.message,
      });
    }
  }

  async sendForcePreventive2(claimId: string) {
    try {
      const validStates = [ClaimStatusEnum.JOINED, ClaimStatusEnum.IN_PROGRESS];
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        generalManagement,
        shortId,
        declarant,
        vehicle,
        serviceOrder,
        claimStatus,
      } = foundClaim;
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;

      const subject = this.generateSubjectByClaim(foundClaim);

      if (!subject)
        throw new NotAcceptableException(
          'The claim warranty not apply for this mail',
        );

      await this.buildAnexoDocument({
        claimId: id,
        docs: true,
        excludes: ['CROB', 'CRQ'],
        build: validStates.includes(claimStatus.name) ? true : false,
      });

      this.logger.customInfo('ANEXO A DATA', foundClaim);

      await this.commonMailerService.sendMail({
        template: 'preventive-2-with-links',
        from: this.mailSender,
        to: [
          process.env.PSS_PREVENTIVE_EMAILS_2 || '',
          ...(serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RGT
            ? [
                process.env.PSS_PREVENTIVE_EMAILS_3,
                process.env.PSS_DP_RGT_EMAILS,
              ]
            : []),
        ]
          // Convertir cualquier cadena de múltiples correos en elementos individuales
          .flatMap((email) => email.split(','))
          // Eliminar correos vacíos y espacios extra
          .filter((email) => email.trim() !== '')
          // Filtrar correos únicos
          .filter((email, index, self) => self.indexOf(email) === index)
          // Unir de nuevo en una cadena separada por comas
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject: `${subject} / SIN CIA ${
          serviceOrder?.insuranceCompanyClaimId || ''
        }`,
        context: {
          anexoaUrl: `${
            process.env.PUBLIC_ANEXOA_URL
          }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
            id,
          )}&type=ANXA`,
          filename,
        },
      });

      await this.generalManagementService.putDatePreventive2Date(
        generalManagement.id,
      );
    } catch (error) {
      console.log(error);
      this.logger.customError(
        `ClaimDeclarationMailerService.sendForcePreventive2`,
        {
          error: error?.response?.data || error?.message,
        },
      );
    }
  }

  async sendPreventive3Mail(claimId: string, force?: boolean) {
    let context = null;
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        claimDate,
        generalManagement,
        shortId,
        claimStatus,
        vehicle,
        declarant,
        driver,
        serviceOrder,
      } = foundClaim;

      if (
        claimStatus.name !== ClaimStatusEnum.NOT_ACCEPTED &&
        claimStatus.name !== ClaimStatusEnum.ACCEPTED
      )
        throw new BadRequestException(
          'preventive mail 3 is exclusive for claims in accepted and not accepted state',
        );
      const subject = `Resolución de Declaración de Siniestro ${shortId} / ${vehicle.deviceId}`;
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;
      await this.buildAnexoDocument({
        claimId: id,
        docs: true,
        build: force ? true : false,
      });

      context = {
        osId: serviceOrder.osId,
        shortId,
        deviceId: vehicle.deviceId,
        claimDate: DateTime.fromISO(claimDate as any).toFormat('dd/MM/yyyy'),
        osTypeDescription: claimStatus.name,
        osTypeDescriptionLower: claimStatus.name.toLocaleLowerCase(),
        rejectionReason:
          claimStatus.rejectionReason ||
          'Comentarios pendientes por parte de Seguros',
      };

      if (claimStatus.name === ClaimStatusEnum.ACCEPTED) {
        context.anexoaUrl = `${
          process.env.PUBLIC_ANEXOA_URL
        }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
          id,
        )}&type=ANXA_CLI`;
        context.filename = filename;
      }

      const result = await this.commonMailerService.sendMail({
        template:
          claimStatus.name === ClaimStatusEnum.ACCEPTED
            ? 'claim-accepted'
            : 'preventive-3',
        from: this.mailSender,
        to: [
          ...declarant?.emails,
          ...driver?.emails,
          process.env.NODE_ENV === 'PROD'
            ? serviceOrder.contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
        ]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject,
        context,
      });

      await this.generalManagementService.putDatePreventive3Date(
        generalManagement.id,
      );

      return result;
    } catch (error) {
      console.log(error);
      this.logger.customError(`ClaimMailerService.sendPreventive3Mail`, {
        error: JSON.stringify(error),
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async sendAcceptedClaimMail(claimId: string, force?: boolean) {
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        id,
        shortId,
        claimDate,
        generalManagement,
        serviceOrder,
        vehicle,
        declarant,
        driver,
        claimStatus,
      } = foundClaim;

      const subject = `Resolución de Declaración de Siniestro ${shortId} / ${vehicle.deviceId}`;
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;
      await this.buildAnexoDocument({
        claimId: id,
        docs: true,
        build: force ? true : false,
      });

      if (subject) {
        const result = await this.commonMailerService.sendMail({
          template: 'claim-accepted',
          from: this.mailSender,
          to: [
            ...declarant?.emails,
            ...driver?.emails,
            process.env.NODE_ENV === 'PROD'
              ? serviceOrder.contractSupervisorEmail
              : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
          ]
            .filter((value, index, self) => self.indexOf(value) === index)
            .join(','),
          bcc: process.env.PSS_BCC_EMAILS,
          subject,
          context: {
            osId: serviceOrder.osId,
            shortId,
            deviceId: vehicle.deviceId,
            claimDate: DateTime.fromISO(claimDate as any).toFormat(
              'dd/MM/yyyy',
            ),
            osTypeDescriptionLower: claimStatus.name.toLocaleLowerCase(),
            rejectionReason:
              claimStatus.rejectionReason ||
              'Comentarios pendientes por parte de Seguros',
            anexoaUrl: `${
              process.env.PUBLIC_ANEXOA_URL
            }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
              id,
            )}&type=ANXA_CLI`,
            filename,
          },
        });

        await this.generalManagementService.putDatePreventive3Date(
          generalManagement.id,
        );

        return result;
      }
    } catch (error) {
      this.logger.customError(`ClaimMailerService.sendAcceptedClaimMail`, {
        error: error?.response?.data || error?.message,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async sendNullClaimMail(claimId: string) {
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);
      const {
        shortId,
        claimDate,
        claimTime,
        serviceOrder,
        vehicle,
        declarant,
        driver,
        claimStatus,
      } = foundClaim;

      const subject = `Resolución de Declaración de Siniestro ${shortId} / ${vehicle.deviceId} SINIESTRO NULO`;

      return await this.commonMailerService.sendMail({
        template: 'claim-null',
        from: this.mailSender,
        to: [
          ...declarant?.emails,
          ...driver?.emails,
          process.env.NODE_ENV === 'PROD'
            ? serviceOrder.contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
        ]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject,
        context: {
          osId: serviceOrder.osId,
          shortId,
          deviceId: vehicle.deviceId,
          claimDate: DateTime.fromISO(claimDate as any).toFormat('dd/MM/yyyy'),
          osTypeDescription: 'ANULADO',
          osTypeDescriptionLower: claimStatus.name.toLocaleLowerCase(),
          rejectionReason:
            claimStatus.rejectionReason ||
            'Comentarios pendientes por parte de Seguros',
          claimHour: claimTime,
        },
      });
    } catch (error) {
      this.logger.customError(`ClaimMailerService.sendNullClaimMail`, {
        error: error?.response?.data || error?.message,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  async claimFollowingmail(claimId: string): Promise<void> {
    const foundClaim = await this.claimFindService.findOne(claimId);
    const {
      id,
      declarant,
      driver,
      claimDate,
      claimTime,
      vehicle,
      shortId,
      serviceOrder,
      documents,
      generalManagement,
    } = foundClaim;

    const requiredDocuments = documents.filter(
      (doc) => doc.state && doc.filename === null && doc.required,
    );

    if (
      !requiredDocuments.length &&
      !generalManagement.monitoringClientMailDate1
    ) {
      this.logger.customInfo('Todos los documentos cargados, enviando correo', {
        id,
      });

      const subject = `Seguimiento de Declaración de Siniestro ID ${shortId} / ${vehicle?.deviceId}`;
      const template = 'claim-declaration';
      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;
      await this.buildAnexoDocument({
        claimId: id,
        docs: true,
      });

      await this.commonMailerService.sendMail({
        template,
        from: this.mailSender,
        to: [
          ...declarant?.emails,
          ...driver?.emails,
          process.env.NODE_ENV === 'PROD'
            ? serviceOrder.contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
        ]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject,
        context: {
          declarantName: declarant.declarantFullName,
          deviceId: vehicle.deviceId,
          shortId,
          claimDate: moment(claimDate).format('DD/MM/YYYY'),
          claimHour: claimTime,
          anexoaUrl: `${
            process.env.PUBLIC_ANEXOA_URL
          }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(
            id,
          )}&type=ANXA_CLI`,
          filename,
        },
      });

      await this.generalManagementService.putDateMonitoring1Date(
        generalManagement.id,
      );
    }
  }

  async buildAnexoDocument({
    claimId,
    build = false,
    docs = true,
    excludes = null,
  }: SendPreventiveMailDto) {
    // const pdfBuffer: any = null;
    const foundClaim = await this.claimFindService.findOne(claimId);
    const { createdAt, vehicle, declarant, shortId, documents } = foundClaim;
    let filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_${
      docs ? 'ANXA_CLI' : 'ANXB'
    }_${shortId}.pdf`;

    let doc = null;
    if (!build) {
      doc = await this.commonDocsService.getObject({
        filename,
        folder: S3Folders.CLAIM_ANALYSIS,
        subFolder: createdAt.getFullYear().toString(),
      });
    }

    if (excludes) {
      filename = `${vehicle.deviceId}_${
        declarant.customerIdentityNumber
      }_${'ANXA'}_${shortId}.pdf`;

      foundClaim.documents = documents?.filter(
        (doc) => !excludes.includes(doc.documentType.code),
      );
    }

    if (!docs) {
      foundClaim.documents = [];
    }

    if (build) {
      this.logger.customInfo('the document has been reconstructed', {
        filename,
      });

      this.logger.customInfo('ClaimMailerService.buildAnexoDocument', {
        foundClaim,
      });

      const pdfBuffer = await this.pdfKitService.htmlToPdf(foundClaim);

      this.logger.customInfo('ClaimMailerService.buildAnexoDocument', {
        pdfBufferIsOK: !!pdfBuffer,
      });

      const attachmentFiles: Array<Express.Multer.File> = [
        {
          fieldname: 'file',
          originalname: filename,
          encoding: 'UTF8',
          mimetype: 'application/pdf',
          buffer: pdfBuffer,
          size: pdfBuffer.length,
          destination: null,
          filename: null,
          path: null,
          stream: null,
        },
      ];

      const folder = S3Folders.CLAIM_ANALYSIS;
      const subFolder = createdAt.getFullYear().toString();

      const uploadResult = await this.commonDocsService.uploadFiles(
        attachmentFiles,
        S3Sites.PSS,
        {
          folder,
          subFolder,
        },
      );
      this.logger.customInfo('ClaimMailerService.buildAnexoDocument', {
        uploadResult,
      });

      return pdfBuffer;
    }

    if (build && doc.buffer) {
      this.logger.customInfo('the file exists on s3', doc.filename);
      // pdfBuffer = doc.buffer;
      return Buffer.from(doc.buffer, 'base64');
    } else {
      // pdfBuffer = await this.pdfKitService.htmlToPdf(foundClaim);
      this.logger.customInfo('The new file file has been generated', {
        filename,
      });

      return await this.pdfKitService.htmlToPdf(foundClaim);
    }
  }

  generateSubjectByClaim({ serviceOrder, vehicle }: Claim) {
    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RC) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / DAÑOS PROPIOS MÁS RESPONSABILIDAD CIVIL`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RC_N3) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / (PREVENTIVO) DAÑOS PROPIOS + 3° AFECTADO SIN DATOS`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RGT) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / (PREVENTIVO) DAÑOS PROPIOS MÁS RECUPERO DE GASTOS`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.POS_PT) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / POSIBLE PT`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.POS_PT_RC) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / POSIBLE PT + RESPONSABILIDAD CIVIL`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.PT_ROBO) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / PÉRDIDA TOTAL POR ROBO`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.RC) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / SOLO RESPONSABILIDAD CIVIL`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.RGT) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / 3º CULPABLE Y GAMA SIN DAÑO`;
    }

    if (serviceOrder.claimWarranty === ClaimWarrantyEnum.DP_RGT_N3) {
      return `${serviceOrder.osId} / ${vehicle.deviceId} / DAÑOS PROPIOS + 3° CULPABLE SIN DATOS`;
    }

    this.logger.customError(`ClaimMailerService.generateSubjectByClaim`, {
      message: 'The claim warranty not apply for this preventive mail',
    });

    return false;
  }
}
