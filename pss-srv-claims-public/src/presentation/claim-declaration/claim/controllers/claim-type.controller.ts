import { Controller, Get } from '@nestjs/common';
import { ClaimTypeService } from 'src/application/claim-declaration/claim-type/claim-type.service';

@Controller('claims')
export class ClaimTypeController {
  constructor(private readonly claimTypeService: ClaimTypeService) {}
  @Get('types')
  findTypes() {
    return this.claimTypeService.findAll();
  }
}
