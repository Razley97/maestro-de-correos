import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { CryptoJsService } from 'src/external-services/crypto-js/crypto-js.service';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims/pss-srv-claims.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';

@Injectable()
export class ClaimDeclarationMailerService {
  private readonly mailSender = process.env.PSS_MAIL_SENDER;

  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    private readonly commmonMailerService: CommonMailerService,
    private readonly logger: LoggerService,
    private readonly pssSrvClaimsService: PssSrvClaimsService,
    private readonly cryptoJsService: CryptoJsService,
  ) {}

  async sendClaimDeclarationMail(claimId: string) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { id: claimId },
        relations: [
          'driver',
          'declarant',
          'vehicle',
          'documents.documentType',
          'serviceOrder',
        ],
      });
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
      } = foundClaim;

      const filename = `${vehicle.deviceId}_${declarant.customerIdentityNumber}_ANXA_${shortId}.pdf`;
      await this.pssSrvClaimsService.buildAnexoA({
        claimId: id,
        build: true,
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
      } else {
        await this.claimRepository.update(claimId, {
          lastDocumentDate: new Date().toISOString(),
        });
      }

      await this.commmonMailerService.sendMail({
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

      this.logger.customInfo('The declaration email has been sent.', {
        shortId,
      });
      return;
    } catch (error) {
      console.log(error);
      this.logger.customError(`ClaimMailerService.sendClaimDeclarationMail`, {
        error: error?.response?.data || error?.message,
      });
    }
  }
}
