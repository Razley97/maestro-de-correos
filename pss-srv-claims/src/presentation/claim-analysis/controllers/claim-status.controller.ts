import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Put,
    Query,
} from '@nestjs/common';
import { GetClaimDto } from 'src/application/claim-analysis/manage/dto/get.claim.dto';
import { ClaimStatusService } from 'src/application/claim-analysis/manage/services/claim-status.service';
import { PutClaimStatusDto } from 'src/application/legacy-claim-declaration/claim-status/dto/put.status.dto';

@Controller('claim-analysis')
export class ClaimStatusController {
  constructor(private readonly claimStatusService: ClaimStatusService) {}

  @Get('statuses')
  finAll() {
    return this.claimStatusService.findAll();
  }

  @Put('statuses/:claimId')
  putStatus(
    @Param('claimId', ParseUUIDPipe) claimId: string,
    @Body() putClaimStatusDto: PutClaimStatusDto,
    @Query() query: GetClaimDto,
  ) {
    return this.claimStatusService.putStatusByClaimId(
      claimId,
      putClaimStatusDto,
      query,
    );
  }
}
