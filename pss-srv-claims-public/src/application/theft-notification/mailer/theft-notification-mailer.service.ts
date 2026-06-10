import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { CommonMailerService } from 'src/infraestructure/external-services/common-mailer-service/common-mailer.service';
import { Repository } from 'typeorm';

@Injectable()
export class TheftNotificationMailerService {
  private readonly mailSender = process.env.PSS_MAIL_SENDER;
  private readonly redirectionUrl = process.env.REDIRECT_THEFT_NOTIFICATION_URL;
  constructor(
    @InjectRepository(Theft)
    private readonly theftRepository: Repository<Theft>,
    private readonly commmonMailerService: CommonMailerService,
  ) {}

  async sendTheftNotificationMail(theftId: string) {
    try {
      const foundTheft = await this.theftRepository
        .createQueryBuilder('theft')
        .leftJoinAndSelect('theft.claim', 'claim')
        .leftJoinAndSelect('claim.declarant', 'declarant')
        .leftJoinAndSelect('claim.serviceOrder', 'serviceOrder')
        .where('theft.id = :id', { id: theftId })
        .getOne();

      const {
        emails,
        id,
        fullName,
        phoneNumber,
        deviceId,
        observations,
        contractSupervisorEmail,
        customerEmail,
      } = foundTheft;
      const shortId = `${id.substring(0, 4)}${id.slice(
        -4,
      )}`.toLocaleUpperCase();
      return await this.commmonMailerService.sendMail({
        template: 'theft-notification',
        from: this.mailSender,
        to: [
          ...emails,
          ...([process.env.THEFT_NOTIFICATION_EMAILS] || []),
          process.env.NODE_ENV === 'PROD'
            ? contractSupervisorEmail
            : process.env.PSS_TEST_CONTRACT_SUPERVISOR_EMAIL,
          customerEmail,
        ]
          .filter((value, index, self) => self.indexOf(value) === index)
          .join(','),
        bcc: process.env.PSS_BCC_EMAILS,
        subject: `Notificación de Vehículo Robado Patente ${deviceId}`,
        context: {
          fullName: fullName.toLocaleUpperCase(),
          phoneNumber,
          shortId,
          deviceId,
          observations,
          redirectionUrl: this.redirectionUrl,
        },
      });
    } catch (error) {
      console.log(error);
    }
  }
}
