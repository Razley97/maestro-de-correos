import { Controller, Get, UseGuards } from '@nestjs/common';
import { SignageService } from 'src/application/v1/claim-declaration/signage/signage.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class SignageController {
  constructor(private readonly signageService: SignageService) {}

  @Get('signages')
  @UseGuards(ApiKeyGuard)
  async findAll() {
    return await this.signageService.findAll();
  }
}
