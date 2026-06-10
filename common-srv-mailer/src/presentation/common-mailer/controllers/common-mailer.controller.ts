import {
  Body,
  Controller,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommonMailerService } from 'src/application/common-mailer/common-mailer.service';
import { BodyMailDto } from 'src/application/common-mailer/dto/body.mail.dto';
import { SendMailDto } from 'src/application/common-mailer/dto/send.mail.dto';

@ApiTags('mailer')
@Controller()
export class CommonMailerController {
  constructor(private readonly commmonMailerService: CommonMailerService) {}

  @Post('mailer')
  @ApiOperation({
    summary: 'Envía un correo electrónico con archivos adjuntos opcionales',
  })
  @ApiQuery({
    name: 'SendMailDto',
    type: SendMailDto,
    description: 'Datos del correo a enviar',
  })
  @ApiBody({
    type: BodyMailDto,
    description: 'Cuerpo del correo con el contexto a enviar',
  })
  @ApiResponse({ status: 201, description: 'Correo enviado correctamente' })
  @ApiResponse({ status: 400, description: 'Solicitud inválida' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(
    AnyFilesInterceptor({
      limits: {
        fileSize: 1048576 * 7,
      },
    }),
  )
  sendEmail(
    @Query() sendMailDto: SendMailDto,
    @Body() { context }: BodyMailDto,
    @UploadedFiles() files?: Array<Express.Multer.File>,
  ) {
    return this.commmonMailerService.send({ ...sendMailDto, context }, files);
  }

  @Post('mass-mailer')
  @Throttle({ default: { limit: 1000, ttl: 60000 } })
  @ApiOperation({
    summary:
      'Envío masivo de correos electrónicos con archivos adjuntos opcionales',
  })
  @ApiQuery({
    name: 'SendMailDto',
    type: SendMailDto,
    description: 'Datos del correo a enviar',
  })
  @ApiBody({
    type: BodyMailDto,
    description: 'Cuerpo del correo con el contexto a enviar',
  })
  @ApiResponse({ status: 201, description: 'Correo enviado correctamente' })
  @ApiResponse({ status: 400, description: 'Solicitud inválida' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(
    AnyFilesInterceptor({
      limits: {
        fileSize: 1048576 * 7,
      },
    }),
  )
  sendMassiveEmail(
    @Query() sendMailDto: SendMailDto,
    @Body() { context }: BodyMailDto,
    @UploadedFiles() files?: Array<Express.Multer.File>,
  ) {
    return this.commmonMailerService.send({ ...sendMailDto, context }, files);
  }
}
