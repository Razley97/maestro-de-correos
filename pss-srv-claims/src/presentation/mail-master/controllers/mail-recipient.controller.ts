import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateMailRecipientDto } from 'src/application/mail-master/mail-recipient/dto/create.mail-recipient.dto';
import { MailRecipientPaginationDto } from 'src/application/mail-master/mail-recipient/dto/mail-recipient.pagination.dto';
import { UpdateMailRecipientDto } from 'src/application/mail-master/mail-recipient/dto/update.mail-recipient.dto';
import { MailRecipientService } from 'src/application/mail-master/mail-recipient/mail-recipient.service';

@ApiTags('Mail Master')
@Controller('mail-master')
export class MailRecipientController {
  constructor(
    private readonly mailRecipientService: MailRecipientService,
  ) {}

  @Post('recipients')
  create(@Body() dto: CreateMailRecipientDto) {
    return this.mailRecipientService.create(dto);
  }

  @Get('recipients')
  findAll(@Query() dto: MailRecipientPaginationDto) {
    return this.mailRecipientService.findAll(dto);
  }

  @Get('recipients/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.mailRecipientService.findOne(id);
  }

  @Put('recipients/:id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMailRecipientDto,
  ) {
    return this.mailRecipientService.update(id, dto);
  }

  @Delete('recipients/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.mailRecipientService.remove(id);
  }

  @Get('recipient-types')
  findAllRecipientTypes() {
    return this.mailRecipientService.findAllRecipientTypes();
  }

  @Get('notification-types')
  findAllNotificationTypes() {
    return this.mailRecipientService.findAllNotificationTypes();
  }
}
