import {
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
import { DocumentService } from 'src/application/legacy-claim-declaration/document/document.service';
import { GetParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/search.s3-object.dto';

@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  // GET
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
      limits: {
        fileSize: 1048576 * 7,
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

  // PUT
  @Put(':site/:documentType')
  @UseInterceptors(
    AnyFilesInterceptor({
      limits: {
        fileSize: 1048576 * 7,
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
