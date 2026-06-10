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
  UseGuards,
} from '@nestjs/common';
import { MailRecipientBffService } from 'src/application/v1/mail-master/mail-recipient.service';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1/mail-master')
export class MailRecipientBffController {
  constructor(
    private readonly mailRecipientService: MailRecipientBffService,
  ) {}

  @Post('recipients')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_EDIT)
  @UseGuards(PermissionGuard)
  create(@Body() body: any) {
    return this.mailRecipientService.create(body);
  }

  @Get('recipients')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_VIEW)
  @UseGuards(PermissionGuard)
  findAll(@Query() query: any) {
    return this.mailRecipientService.findAll(query);
  }

  @Get('recipients/:id')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_VIEW)
  @UseGuards(PermissionGuard)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.mailRecipientService.findOne(id);
  }

  @Put('recipients/:id')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_EDIT)
  @UseGuards(PermissionGuard)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: any) {
    return this.mailRecipientService.update(id, body);
  }

  @Delete('recipients/:id')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_EDIT)
  @UseGuards(PermissionGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.mailRecipientService.remove(id);
  }

  @Get('recipient-types')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_VIEW)
  @UseGuards(PermissionGuard)
  findAllRecipientTypes() {
    return this.mailRecipientService.findAllRecipientTypes();
  }

  @Get('notification-types')
  @RequirePermissions(PSSPermissions.PSS_MAIL_MASTER_VIEW)
  @UseGuards(PermissionGuard)
  findAllNotificationTypes() {
    return this.mailRecipientService.findAllNotificationTypes();
  }
}
