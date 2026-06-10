import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
} from '@nestjs/common';
import { ClaimCauseService } from 'src/application/legacy-claim-declaration/claim-cause/claim-cause.service';
import { CreateClaimCauseDto } from 'src/application/legacy-claim-declaration/claim-cause/dto/create-claim-cause.dto';

@Controller('claims')
export class ClaimCauseController {
  constructor(private readonly claimCauseService: ClaimCauseService) {}

  @Get('causes')
  finAll() {
    return this.claimCauseService.findAll();
  }

  @Get('causes/:id')
  findCommunesByRegion(@Param('id', ParseUUIDPipe) id: string) {
    return this.claimCauseService.findByClaimTypeId(id);
  }

  @Post('causes')
  create(@Body() createClaimCauseDto: CreateClaimCauseDto) {
    return this.claimCauseService.create(createClaimCauseDto);
  }
}
