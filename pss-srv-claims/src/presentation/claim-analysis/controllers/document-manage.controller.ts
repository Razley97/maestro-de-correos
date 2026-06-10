import { HttpService } from '@nestjs/axios';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { PublicDocumentQueryDto } from 'src/application/claim-analysis/manage/dto/document/get.query-public-document.dto';
import { PutDocumentEntityDto } from 'src/application/claim-analysis/manage/dto/document/put.document-entity.dto';
import {
  GetDocumentByCodeDto,
  GetDocumentByFilenameDto,
} from 'src/application/claim-analysis/manage/dto/get.document-by-code.dto';
import { GetDocumentDto } from 'src/application/claim-analysis/manage/dto/get.document.dto';
import { PutDocumentDto } from 'src/application/claim-analysis/manage/dto/put.document.dto';
import { UserDto } from 'src/infraestructure/common/dto/user.dto';
import { isValidAllowedTypes } from 'src/infraestructure/common/helpers/allowed-types.helper';
import { DocumentManageService } from '../../../application/claim-analysis/manage/services/document-manage.service';

@Controller('claim-analysis')
export class DocumentManageController {
  constructor(
    private readonly documentManageService: DocumentManageService,
    private readonly httpService: HttpService,
  ) {}

  @Get('documents/anexoa')
  getAnexoAUrl(@Query() querydto: PublicDocumentQueryDto) {
    return this.documentManageService.getAnexoAUrl(querydto);
  }

  @Get('documents/view/pss')
  getBase64ObjectPSS(
    @Query() getDocumentByFilenameDto: GetDocumentByFilenameDto,
  ) {
    return this.documentManageService.getBase64DocumentByClaimId(
      getDocumentByFilenameDto,
    );
  }

  @Get('manage/documents/sharepoint_async/:claimId')
  getSPDocumentAsync(@Param('claimId') claimId: string) {
    return this.documentManageService.downloadAnexoAsync(claimId);
  }

  @Get('manage/documents/sharepoint/:claimId')
  getSPDocument(@Param('claimId') claimId: string) {
    return this.documentManageService.downloadAnexoA(claimId);
  }

  @Put('manage/documents/:documentId')
  toggleRequired(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Query() queryString: UserDto,
  ) {
    return this.documentManageService.toggleByDocumentId(
      documentId,
      queryString,
    );
  }

  @Put('documents-entity/public/:documentId')
  updatePublicDocumentEntity(
    @Param('documentId')
    id: string,
    @Body() putDocumentEntityDto: PutDocumentEntityDto,
  ) {
    return this.documentManageService.publicUpdate(id, putDocumentEntityDto);
  }

  @Get('documents/public/:site')
  getPublicUrl(
    @Param() getDocumentDto: GetDocumentDto,
    @Query() querydto: PublicDocumentQueryDto,
  ) {
    return this.documentManageService.getPublicUrl(getDocumentDto, querydto);
  }

  @Get('documents/:site/:documentId')
  getUrl(@Param() getDocumentDto: GetDocumentDto) {
    return this.documentManageService.getUrl(getDocumentDto);
  }

  @Post('documents/:site/:documentId')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: isValidAllowedTypes,
      limits: {
        fileSize: 1048576 * 10,
      },
    }),
  )
  uploadFiles(
    @Param() putDocumentDto: PutDocumentDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query() user: UserDto,
  ) {
    return this.documentManageService.uploadFiles(
      files,
      putDocumentDto,
      user,
      false,
    );
  }

  @Post('documents-client/:site/:documentId')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: isValidAllowedTypes,
      limits: {
        fileSize: 1048576 * 10,
      },
    }),
  )
  uploadPublicFiles(
    @Param() putDocumentDto: PutDocumentDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query() user: UserDto,
  ) {
    return this.documentManageService.uploadFiles(
      files,
      putDocumentDto,
      user,
      true,
    );
  }

  @Get('documents')
  getFileByCode(@Query() getDocumentDto: GetDocumentByCodeDto) {
    return this.documentManageService.getFileByCode(getDocumentDto);
  }

  @Put('documents/:site/:documentId')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: isValidAllowedTypes,
      limits: {
        fileSize: 1048576 * 10,
      },
    }),
  )
  updateFiles(
    @Param() putDocumentDto: PutDocumentDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    return this.documentManageService.updateFile(files, putDocumentDto);
  }

  @Put('documents-entity/:documentId')
  updateDocumentEntity(
    @Param('documentId')
    id: string,
    @Body() putDocumentEntityDto: PutDocumentEntityDto,
    @Query() user: UserDto,
  ) {
    return this.documentManageService.update(id, putDocumentEntityDto, user);
  }
}
