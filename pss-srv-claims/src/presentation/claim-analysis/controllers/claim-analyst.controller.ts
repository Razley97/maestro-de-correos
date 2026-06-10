import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { AnalystService } from 'src/application/claim-analysis/analyst/analyst.service';
import { PutClaimAnalystDto } from 'src/application/claim-analysis/analyst/dto/put.claim-analyst.dto';

@Controller('claims-analysis')
export class ClaimAnalystController {
  constructor(private readonly analystService: AnalystService) {}

  @Get('analysts')
  getAnalystList() {
    return this.analystService.getAnalystSelectorList();
  }

  @Put('analysts')
  putAnalyst(
    @Body() putClaimAnalystDto: PutClaimAnalystDto,
    @Query('userId') userId: string,
  ) {
    return this.analystService.reassignAnalystOnClaim(
      putClaimAnalystDto,
      userId,
    );
  }
}
