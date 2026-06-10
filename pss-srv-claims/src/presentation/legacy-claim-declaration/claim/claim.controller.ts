import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateClaimDto } from 'src/application/legacy-claim-declaration/claim/dto/create.claim.dto';
import { GetClaimDto } from 'src/application/legacy-claim-declaration/claim/dto/get.claim.dto';
import { ClaimService } from '../../../application/legacy-claim-declaration/claim/claim.service';

@Controller('claims')
export class ClaimDeclarationController {
  constructor(private readonly claimService: ClaimService) {}

  @Get('tracking/:shortId')
  findOne(@Param() getClaimDto: GetClaimDto) {
    return this.claimService.findOne(getClaimDto);
  }

  @Post()
  createClaim(@Body() createClaimDto: CreateClaimDto) {
    return this.claimService.createWithTransaction(createClaimDto);
  }
}
