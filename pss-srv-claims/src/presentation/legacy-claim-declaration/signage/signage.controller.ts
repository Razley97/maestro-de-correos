import { Controller, Get } from '@nestjs/common';
import { SignageService } from 'src/application/legacy-claim-declaration/signage/signage.service';

@Controller('signages')
export class SignageController {
  constructor(private readonly signageService: SignageService) {}

  @Get()
  findAll() {
    return this.signageService.findAll();
  }
}
