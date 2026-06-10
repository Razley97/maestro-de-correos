import {
    BadRequestException,
    Body,
    Controller,
    Get,
    HttpException,
    NotAcceptableException,
    NotFoundException,
    Param,
    ParseUUIDPipe,
    Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ClaimMailerService } from 'src/application/claim-analysis/mailer/claim-mailer.service';
import { SendPreventiveMailDto } from 'src/application/claim-analysis/mailer/dto/send-preventive-mail.dto';
import { ClaimFindService } from 'src/application/claim-analysis/manage/services/claim-find.service';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

@Controller('claim-analysis')
export class ClaimMailerController {
  constructor(
    private readonly claimMailerService: ClaimMailerService,
    private readonly claimFindService: ClaimFindService,
    private readonly logger: LoggerService,
  ) {}

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/declaration/:claimId')
  async sendClaimDeclarationEmail(
    @Param('claimId', ParseUUIDPipe) claimId: string,
  ) {
    this.claimMailerService
      .sendClaimDeclarationMail(claimId)
      .then((response) =>
        this.logger.customInfo(
          `El correo de la declaración ha sido reenviado para siniestro: ${response.shortId}`,
          {
            response: response.shortId,
          },
        ),
      )
      .catch((error) =>
        this.logger.customError(
          'Ha ocurrido un error al reenviar el correo de la declaración.',
          {
            response: error,
          },
        ),
      );

    return { message: `El correo de la declaración está en proceso de envío` };
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/first-preventive/:claimId')
  sendFirstEmail(@Param('claimId', ParseUUIDPipe) claimId: string) {
    return this.claimMailerService.sendPreventive1Mail(claimId);
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/second-preventive/:claimId')
  async sendSecondEmail(@Param('claimId', ParseUUIDPipe) claimId: string) {
    try {
      const foundClaim = await this.claimFindService.findOne(claimId);

      if (
        [ClaimStatusEnum.NULL, ClaimStatusEnum.NOT_ACCEPTED].includes(
          foundClaim.claimStatus.name,
        )
      )
        throw new NotFoundException('Not found document for this claim');

      const isClaimWarrantyValid =
        this.claimMailerService.generateSubjectByClaim(foundClaim);

      if (!isClaimWarrantyValid)
        throw new NotAcceptableException(
          'The claim warranty not apply for this mail',
        );

      this.claimMailerService
        .sendForcePreventive2(claimId)
        .then((data) =>
          this.logger.customInfo('El correo preventivo 2 ha sido reenviado.', {
            response: data,
          }),
        )
        .catch((error) =>
          this.logger.customError(
            'Ha ocurrido un error al reenviar el correo preventivo 2.',
            {
              response: error,
            },
          ),
        );

      return { message: `El correo preventivo 2 está en proceso de envío` };
    } catch (error) {
      this.logger.customError('Preventive 2 mailer error', {
        error: error?.response?.data || error?.message,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/third-preventive/:claimId')
  async sendthirdEmail(@Param('claimId', ParseUUIDPipe) claimId: string) {
    try {
      const { claimStatus } = await this.claimFindService.findOne(claimId);
      if (
        claimStatus.name !== ClaimStatusEnum.NOT_ACCEPTED &&
        claimStatus.name !== ClaimStatusEnum.ACCEPTED
      )
        throw new BadRequestException(
          'preventive mail 3 is exclusive for claims in accepted and not accepted state',
        );
      this.claimMailerService
        .sendPreventive3Mail(claimId)
        .then((data) =>
          this.logger.customInfo('El correo preventivo 3 ha sido reenviado.', {
            response: data,
          }),
        )
        .catch((error) =>
          this.logger.customError(
            'Ha ocurrido un error al reenviar el correo preventivo 3.',
            {
              response: error,
            },
          ),
        );
      return { message: `El correo de resolución está en proceso de envío` };
    } catch (error) {
      this.logger.customError('Preventive 2 mailer error', {
        error: error?.response?.data || error?.message,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  //internal clúster service
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('mailer/preventive/anexoa')
  sendPreventiveEmail(@Body() sendPreventiveMailDto: SendPreventiveMailDto) {
    return this.claimMailerService.buildAnexoDocument(sendPreventiveMailDto);
  }
}
