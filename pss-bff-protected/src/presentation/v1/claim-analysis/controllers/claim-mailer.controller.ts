import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';
import { ClaimAnalysisMailerService } from '../../../../application/v1/claim-analysis/mailer/claim-analysis.mailer';

@Controller('v1/claims')
export class ClaimAnalysisMailerController {
  constructor(
    private readonly claimAnalysisMailer: ClaimAnalysisMailerService,
  ) {}

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/declaration/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  sendClaimDeclaration(@Param('claimId') claimId: string) {
    return this.claimAnalysisMailer.sendClaimDeclarationMail(claimId);
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/first-preventive/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  sendFirstPreventive(@Param('claimId') claimId: string) {
    return this.claimAnalysisMailer.sendFirstPreventive(claimId);
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/second-preventive/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  sendSecondPreventive(@Param('claimId') claimId: string) {
    return this.claimAnalysisMailer.sendSecondPreventive(claimId);
  }

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get('mailer/third-preventive/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  thirdSecondPreventive(@Param('claimId') claimId: string) {
    return this.claimAnalysisMailer.sendThirdPreventive(claimId);
  }

  // 365 mailer
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('mailer/listener/preventive')
  sendSecondEmailListener(@Body() body: any) {
    return this.claimAnalysisMailer.listenerEmail(body);
  }
}
