import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Query,
  Response,
} from '@nestjs/common';
import { ActivateDeactivateTheftDto } from 'src/application/theft-notification/theft/dto/activate-deactivate-theft.dto';
import { AssignTheftToClaimDto } from 'src/application/theft-notification/theft/dto/assign-theft-to-claim.dto';
import { FindAllByPlateDto } from 'src/application/theft-notification/theft/dto/find-all-by-plate.dto';
import { FindOneTheftDto } from 'src/application/theft-notification/theft/dto/find-one.theft.dto';
import { TheftPaginationDto } from 'src/application/theft-notification/theft/dto/theft.pagination.dto';
import { TheftService } from 'src/application/theft-notification/theft/theft.service';

@Controller('theft-notification/thefts')
export class TheftController {
  constructor(private readonly theftService: TheftService) {}

  @Get('list/:deviceId')
  findAllByPlate(@Param() findAllByPlateDto: FindAllByPlateDto) {
    return this.theftService.findAllByPlate(findAllByPlateDto);
  }

  @Put('assign')
  assignTheftInToClaim(@Body() assignTheftToClaimDto: AssignTheftToClaimDto) {
    return this.theftService.assignTheftToClaim(assignTheftToClaimDto);
  }

  @Put('activate-deactivate')
  activateDeactivate(
    @Body() activateDeactivateTheftDto: ActivateDeactivateTheftDto,
  ) {
    return this.theftService.activateDeactivate(activateDeactivateTheftDto);
  }

  @Get()
  async findAll(
    @Query()
    theftPaginationDto: TheftPaginationDto,
    @Response() res,
  ) {
    const thefts = await this.theftService.findAll(theftPaginationDto);

    return res.status(200).send(thefts);
  }

  @Get('get-supervisors')
  async getSupervisorsFromFindAll(
    @Query()
    theftPaginationDto: TheftPaginationDto,
    @Response() res,
  ) {
    const thefts = await this.theftService.getSupervisorsFromFindAll(
      theftPaginationDto,
    );

    return res.status(200).send(thefts);
  }

  @Get(':id')
  async findOne(
    @Param()
    findOne: FindOneTheftDto,
  ) {
    return this.theftService.findOne(findOne.id);
  }
}
