import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ClaimStatusService } from 'src/application/v1/claim-analysis/manage/claim-status.service';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1')
export class ClaimStatusController {
  constructor(private claimStatusService: ClaimStatusService) {}

  @Get('claims/statuses')
  getStatuses() {
    return this.claimStatusService.getStatuses();
  }

  @Put('claims/statuses/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  putStatusByClaimId(
    @Param('claimId', ParseUUIDPipe) claimId: string,
    @Body() body: any,
    @GetUser() user: UserDecorator,
  ) {
    return this.claimStatusService.putStatusByclaimId(claimId, body, user);
  }
}
