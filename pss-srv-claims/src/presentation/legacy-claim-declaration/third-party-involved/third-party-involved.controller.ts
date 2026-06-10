import { Body, Controller, Get, Param, Post, Response } from '@nestjs/common';
import { CreateThirdPartyInvolvedManagementDto } from 'src/application/legacy-claim-declaration/third-party-involved/dto/create.third-party-involved-management.dto';
import { FindOneThirdPartyInvolvedDto } from 'src/application/legacy-claim-declaration/third-party-involved/dto/find-one.third-party-involved.dto';
import { ThirdPartyInvolvedManagementService } from 'src/application/legacy-claim-declaration/third-party-involved/third-party-involved-management.service';

@Controller('third-party-involved')
export class ThirdPartyInvolvedController {
  constructor(
    private readonly thirdPartyInvolvedService: ThirdPartyInvolvedManagementService,
  ) {}

  @Get(':id')
  async findOne(
    @Param()
    findOneThirdPartyInvolvedDto: FindOneThirdPartyInvolvedDto,
    @Response() res,
  ) {
    const thirdParty = await this.thirdPartyInvolvedService.findOne(
      findOneThirdPartyInvolvedDto,
    );

    if (!thirdParty) {
      res.status(204).send();
    }

    res.status(200).send(thirdParty);
  }

  @Get()
  findAll() {
    return this.thirdPartyInvolvedService.findAll();
  }

  @Post()
  create(
    @Body()
    createThirdPartyInvolvedDto: CreateThirdPartyInvolvedManagementDto,
  ) {
    return this.thirdPartyInvolvedService.create(createThirdPartyInvolvedDto);
  }
}
