import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ClaimAnalystService } from 'src/application/v1/claim-analysis/analyst/claim-analyst.service';
import { PutClaimAnalystDto } from 'src/application/v1/claim-analysis/analyst/dto/put.claim-analyst.dto';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1/claims')
export class ClaimAnalystController {
  constructor(private readonly analystService: ClaimAnalystService) {}

  @Get('analysts')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getAnalystList() {
    return this.analystService.getAnalystSelectorList();
  }

  @Put('analysts')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_REASSIGN_ANALYST)
  @UseGuards(PermissionGuard)
  putAnalyst(
    @Body() putClaimAnalystDto: PutClaimAnalystDto,
    @GetUser() user: UserDecorator,
  ) {
    return this.analystService.reassignAnalystOnClaim(
      putClaimAnalystDto,
      user.userId,
    );
  }
}
