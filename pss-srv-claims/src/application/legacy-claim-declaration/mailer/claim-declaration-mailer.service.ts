import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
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
  ) {}

  async sendClaimDeclarationMail(claimId: string) {
    try {
      //TODO: create in claim-declaration service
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
        declarant,
        driver,
        claimDate,
        vehicle,
        shortId,
        documents,
        serviceOrder,
      } = foundClaim;
      return await this.commmonMailerService.sendMail({
        template: 'claim-declaration',
        from: this.mailSender,
        to: [
          ...declarant?.emails,
          ...driver?.emails,
          process.env.NODE_ENV === 'PROD'
            ? serviceOrder.contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
        ].join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject: `Declaración de siniestro ID ${shortId}`,
        context: {
          declarantName: declarant.declarantFullName,
          deviceId: vehicle.deviceId,
          shortId,
          claimDate: new Date(claimDate).toLocaleDateString(),
          documents: documents.filter(
            (doc) => doc.state && doc.filename === null && doc.required,
          ),
        },
      });
    } catch (error) {
      this.logger.customError(
        `ClaimDeclarationMailerService.sendClaimDeclarationMail`,
        {
          error: error?.response?.data || error?.message,
        },
      );
    }
  }
}
