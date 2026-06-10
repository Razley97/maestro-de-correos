import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateJudicialCourtDto } from 'src/application/legacy-claim-declaration/judicial-court/dto/create.judicial-court.dto';

import { JudicialCourtService } from 'src/application/legacy-claim-declaration/judicial-court/judicial-court.service';

@Controller('judicial-court')
export class JudicialController {
  constructor(private readonly judicialCourtService: JudicialCourtService) {}

  // Declarants

  @Get()
  findAllJudicialCourts() {
    return this.judicialCourtService.findAll();
  }

  @Get(':id')
  findOneJudicialCourt(@Param('id') id: string) {
    return this.judicialCourtService.findOne(id);
  }

  @Post()
  createJudicialCourt(@Body() createJudicialCourtDto: CreateJudicialCourtDto) {
    return this.judicialCourtService.create(createJudicialCourtDto);
  }
}
