import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { DocumentService } from 'src/application/v1/claim-analysis/document/document.service';
import {
  GetDocumentByCodeDto,
  GetDocumentByIdDto,
} from 'src/application/v1/claim-analysis/document/dto/get.document-by-code.dto';
import { PublicDocumentQueryDto } from 'src/application/v1/claim-analysis/document/dto/get.query-public-document.dto';
import { PssParamsDto } from 'src/application/v1/claim-analysis/document/dto/pss-param.dto';
import { PutDocumentEntityDto } from 'src/application/v1/claim-analysis/document/dto/put.document-entity.dto';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';
import { ValidateFiles } from 'src/infraestructure/common/decorators/validate-files.decorator';

@Controller('v1')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Get('claims/documents/pss/view')
  viewOnPSSFolder(@Query() getDocumentByCodeDto: GetDocumentByIdDto) {
    return this.documentService.getDocumentById(getDocumentByCodeDto);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Get('claims/documents')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getDocumentByCode(@Query() getDocumentByCodeDto: GetDocumentByCodeDto) {
    return this.documentService.getDocumentByCode(getDocumentByCodeDto);
  }

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Get('claims/documents/public')
  async getPublicPresignedUrl(
    @Res() res: Response,
    @Query() queryDto: PublicDocumentQueryDto,
  ) {
    const { url } = await this.documentService.getPublicPresignedUrl(queryDto);

    res.status(302).redirect(url);
  }

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Get('claims/documents/anexoa')
  async getAnexoAPresignedUrl(
    @Res() res: Response,
    @Query() queryDto: PublicDocumentQueryDto,
  ) {
    const { url } = await this.documentService.getAnexoAPresignedUrl(queryDto);

    res.status(302).redirect(url);
  }

  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Put('claims/documents/public/:documentId')
  updatePublicDocument(
    @Param('documentId')
    id: string,
    @Body() putDocumentEntityDto: PutDocumentEntityDto,
  ) {
    return this.documentService.updatePublicDocumentEntity(
      id,
      putDocumentEntityDto,
    );
  }

  @Get('claims/documents/sharepoint_async/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getAnexoAAsync(@Param('claimId') claimId: string) {
    return this.documentService.getAnexoAsync(claimId);
  }

  @Get('claims/documents/sharepoint/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getAnexoA(@Param('claimId') claimId: string) {
    return this.documentService.getAnexoA(claimId);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Put('claims/documents/required/:documentId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  setToggleRequired(
    @Param('documentId') documentId: string,
    @GetUser() user: UserDecorator,
  ) {
    return this.documentService.toggleRequired(documentId, user);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Get('claims/documents/:documentId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getPresignedUrl(@Param() pssParamsDto: PssParamsDto) {
    return this.documentService.getPresignedUrl(pssParamsDto);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('claims/documents/:documentId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  @UseInterceptors(AnyFilesInterceptor())
  uploadDocument(
    @Param() pssParamsDto: PssParamsDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
    @GetUser() user: UserDecorator,
  ) {
    return this.documentService.uploadDocument(
      { ...pssParamsDto, ...user },
      files,
    );
  }

  @Post('claims/documents-client/:documentId')
  @UseInterceptors(AnyFilesInterceptor())
  uploadDocumentClient(
    @Param() pssParamsDto: PssParamsDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
  ) {
    return this.documentService.uploadPublicDocument(pssParamsDto, files);
  }

  @Put('claims/documents/:documentId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  @UseInterceptors(AnyFilesInterceptor())
  updateDocument(
    @Param() pssParamsDto: PssParamsDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
  ) {
    return this.documentService.updateDocument(pssParamsDto, files);
  }

  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Put('claims/documents-entity/:documentId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  updateDocumentEntity(
    @Param('documentId')
    id: string,
    @Body() putDocumentEntityDto: PutDocumentEntityDto,
    @GetUser() user: UserDecorator,
  ) {
    return this.documentService.updateDocumentEntity(
      id,
      putDocumentEntityDto,
      user,
    );
  }
}
