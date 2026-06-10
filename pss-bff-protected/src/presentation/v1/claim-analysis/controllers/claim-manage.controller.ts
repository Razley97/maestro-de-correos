import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ClaimManageService } from 'src/application/v1/claim-analysis/manage/claim-manage.service';
import { PutClaimDto } from 'src/application/v1/claim-analysis/manage/dto/put.claim.dto';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1')
export class ClaimManageController {
  constructor(private readonly claimManageService: ClaimManageService) {}

  @Get('claims/manage/vehicle/:deviceId')
  getVehicleByplate(@Param('deviceId') deviceId: string) {
    return this.claimManageService.findVehicleByPlate(deviceId);
  }

  @Post('claims/manage')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_CREATE_CLAIM)
  @UseGuards(PermissionGuard)
  postClaim(@Body() body) {
    return this.claimManageService.postClaim(body);
  }

  @Get('claims/manage/categories')
  getCategories() {
    return this.claimManageService.getCategories();
  }

  @Get('claims/manage/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getClaim(
    @Param('claimId', ParseUUIDPipe) claimId: string,
    @GetUser() user: UserDecorator,
  ) {
    return this.claimManageService.getClaim({ id: claimId, ...user });
  }

  @Put('claims/manage/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  putClaim(
    @Body() putClaimDto: PutClaimDto,
    @Param('claimId', ParseUUIDPipe) claimId: string,
    @GetUser() user: UserDecorator,
  ) {
    return this.claimManageService.putClaim(claimId, {
      ...putClaimDto,
      ...user,
    });
  }

  @Post('claims/manage/unlinkos/:claimId')
  @RequirePermissions(PSSPermissions.PSS_REMOVE_OS_FROM_CLAIM)
  @UseGuards(PermissionGuard)
  postUnlinkOs(
    @Param('claimId') claimId: string,
    @GetUser() user: UserDecorator,
  ) {
    return this.claimManageService.postUnlinkOs(claimId, {...user});
  }
}
