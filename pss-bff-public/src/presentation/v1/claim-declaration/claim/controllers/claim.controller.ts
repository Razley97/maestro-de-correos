import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ClaimService } from 'src/application/v1/claim-declaration/claim/claim.service';
import { CreateClaimDto } from 'src/application/v1/claim-declaration/claim/dto/create.claim.dto';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class ClaimController {
  constructor(private readonly claimService: ClaimService) {}

  @UseGuards(ApiKeyGuard)
  @Get('claims/tracking/:shortId')
  claimTracking(@Param('shortId') shortId: string) {
    return this.claimService.trackingDocuments(shortId);
  }

  @Get('claims/short-id')
  @UseGuards(ApiKeyGuard)
  getShortId() {
    return this.claimService.getShortId();
  }

  @Get('claims/types')
  @UseGuards(ApiKeyGuard)
  findTypes(@Body() body) {
    return this.claimService.findTypes(body);
  }

  @Post('claims')
  @UseGuards(ApiKeyGuard)
  create(@Body() createClaimDto: CreateClaimDto) {
    return this.claimService.create(createClaimDto);
  }
}
