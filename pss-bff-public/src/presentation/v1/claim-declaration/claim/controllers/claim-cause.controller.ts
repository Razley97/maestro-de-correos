import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ClaimCauseService } from 'src/application/v1/claim-declaration/claim/claim-cause.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class ClaimCauseController {
  constructor(private readonly claimCauseService: ClaimCauseService) {}

  @Get('claims/causes/:id')
  @UseGuards(ApiKeyGuard)
  finAll(@Param('id', ParseUUIDPipe) id: string) {
    return this.claimCauseService.findByClaimTypeId(id);
  }
}
