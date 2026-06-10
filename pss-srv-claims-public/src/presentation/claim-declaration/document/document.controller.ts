import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { DocumentService } from 'src/application/claim-declaration/document/document.service';
import { GetParamS3ObjectDto } from 'src/application/claim-declaration/document/dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from 'src/application/claim-declaration/document/dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from 'src/application/claim-declaration/document/dto/search.s3-object.dto';
import { isValidAllowedTypes } from 'src/infraestructure/common/helpers/allowed-types.helper';

@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  // GET

  @Get('view')
  getBase64Object(@Query() { filename }: SearchParamS3ObjectDto) {
    return this.documentService.getBase64Object(filename);
  }

  @Get('view/pss')
  getBase64ObjectPSS(@Query() { filename }: SearchParamS3ObjectDto) {
    return this.documentService.getBase64ObjectPSS(filename);
  }

  @Get('temporal/search')
  searchOnFolder(@Query() searchParamS3ObjectDto: SearchParamS3ObjectDto) {
    return this.documentService.search(searchParamS3ObjectDto);
  }

  @Get(':site')
  getFile(
    @Param() getParamS3ObjectDto: GetParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.documentService.getTemporalFileUrl(
      getParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  //POST
  @Post(':site/:documentType')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: isValidAllowedTypes,
      limits: {
        fileSize: 1048576 * 10,
      },
    }),
  )
  uploadTempFiles(
    @Param() putParamS3ObjectDto: PutParamS3ObjectDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.documentService.uploadFiles(
      files,
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  //POST
  @Post('base64/:site/:documentType')
  uploadBase64TempFiles(
    @Param() putParamS3ObjectDto: PutParamS3ObjectDto,
    @Body() body,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.documentService.uploadBase64Files(
      body,
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  // PUT
  @Put(':site/:documentType')
  @UseInterceptors(
    AnyFilesInterceptor({
      fileFilter: isValidAllowedTypes,
      limits: {
        fileSize: 1048576 * 10,
      },
    }),
  )
  uploadFiles(
    @Param() putParamS3ObjectDto: PutParamS3ObjectDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.documentService.uploadFiles(
      files,
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }
}
