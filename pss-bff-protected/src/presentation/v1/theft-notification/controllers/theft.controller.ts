import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TheftService } from 'src/application/v1/theft-notification/theft/theft.service';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1')
export class TheftController {
  constructor(private readonly theftService: TheftService) {}

  @Get('thefts/list/:deviceId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getTheftsByPlate(@Param('deviceId') deviceId) {
    return this.theftService.findAllByPlate(deviceId);
  }

  @Get('thefts')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getThefts(@Query() query) {
    return this.theftService.findAll(query);
  }

  @Get('thefts/get-supervisors')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getTheftsSupervisors(@Query() query) {
    return this.theftService.getSupervisorsFromFindAll(query);
  }

  @Get('thefts/:id')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getFindOne(@Param('id') id: string) {
    return this.theftService.getFindOne(id);
  }

  @Put('thefts/assign')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  assignTheftInToClaim(@Body() body: any, @GetUser() user: UserDecorator) {
    return this.theftService.assignTheftInToClaim({ ...body, ...user });
  }

  @Put('thefts/activate-deactivate')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  activateDeactivate(@Body() body: any) {
    return this.theftService.activateDeactivate({ ...body });
  }
}
