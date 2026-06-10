import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put
} from '@nestjs/common';
import { ClaimCreateDto } from 'src/application/claim-analysis/manage/dto/create-claim/create.claim.dto';
import { FindVehicleDto } from 'src/application/claim-analysis/manage/dto/find-vehicle.to';
import { PutClaimDto } from 'src/application/claim-analysis/manage/dto/put-claim/put.claim.dto';
import { ClaimFindService } from 'src/application/claim-analysis/manage/services/claim-find.service';
import { ClaimManageService } from 'src/application/claim-analysis/manage/services/claim-manage.service';
import { FindVehicleByPlateService } from 'src/application/claim-analysis/manage/services/find-vehicle-by-plate.service';
import { GeneralManagementService } from '../../../application/claim-analysis/manage/services/general-management.service';

@Controller('claim-analysis')
export class ClaimManagementController {
  constructor(
    private readonly claimManageService: ClaimManageService,
    private readonly claimFindService: ClaimFindService,
    private readonly generalManagementService: GeneralManagementService,
    private readonly findVehicleByPlateService: FindVehicleByPlateService,
  ) {}

  @Get('manage/vehicle/:deviceId')
  getVehicleByplate(@Param() findVehicleDto: FindVehicleDto) {
    return this.findVehicleByPlateService.findByDeviceId(findVehicleDto);
  }

  @Post('manage')
  createClaim(@Body() claimCreateDto: ClaimCreateDto) {
    return this.claimManageService.postClaim(claimCreateDto);
  }

  @Get('manage/categories')
  getClaimCategories() {
    return this.generalManagementService.getClaimCategories();
  }

  @Get('manage/:id')
  getClaim(
    @Param('id', ParseUUIDPipe) id: string,
    // @Query() { userId, role }: GetClaimDto,
  ) {
    return this.claimFindService.findOneWithAllProps(id);
  }

  @Put('manage/:id')
  putClaim(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() putClaimDto: PutClaimDto,
  ) {
    return this.claimManageService.putClaim(id, putClaimDto);
  }

  @Post('manage/unlinkos/:claimId')
  unlinkOS(
    @Param('claimId', ParseUUIDPipe) claimId: string,
    @Body('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.claimManageService.unlinkOS(claimId, userId);
  }
}
