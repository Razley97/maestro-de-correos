import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ClaimDeclarationMailerService } from '../../../../application/claim-declaration/mailer/claim-declaration-mailer.service';

@Controller('claims')
export class ClaimMailerController {
  constructor(
    private readonly claimDeclarationMailerService: ClaimDeclarationMailerService,
  ) {}

  @Get('mailer/:claimId')
  findTypes(@Param('claimId', ParseUUIDPipe) claimId: string) {
    return this.claimDeclarationMailerService.sendClaimDeclarationMail(claimId);
  }
}
