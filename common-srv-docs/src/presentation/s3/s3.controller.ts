import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { CopyParamS3ObjectDto } from 'src/application/s3/dto/copy.s3-object.dto';
import { GetParamS3ObjectDto } from 'src/application/s3/dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from 'src/application/s3/dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from 'src/application/s3/dto/search.s3-object.dto';
import { S3Service } from 'src/application/s3/s3.service';
import { ValidateFiles } from 'src/infraestructure/decorators/validate-files.decorator';

@Controller('storage')
export class S3Controller {
  constructor(private readonly s3Service: S3Service) {}

  @Get('files/search/:site')
  search(
    @Param() getParamS3ObjectDto: GetParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.s3Service.searchFiles(
      getParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  @Post('files/:site')
  @UseInterceptors(AnyFilesInterceptor())
  uploadFile(
    @Param() putParamS3ObjectDto: PutParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
  ) {
    return this.s3Service.putObject(
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
      files,
    );
  }

  @Post('base64/:site')
  @UseInterceptors(AnyFilesInterceptor())
  uploadBase64File(
    @Param() putParamS3ObjectDto: PutParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
    @Body() buffer: string,
  ) {
    return this.s3Service.putBase64Object(
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
      buffer,
    );
  }

  @Get('files/:site')
  getUrlFile(
    @Param() getParamS3ObjectDto: GetParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.s3Service.createPresignedUrlWithClient(
      getParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  @Put('files/:site/:key')
  copyFileFrom(
    @Param() getParamS3ObjectDto: CopyParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.s3Service.copyFileFromTemporalFolder(
      getParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }

  @Delete('files/:site/:key')
  removeFileFrom(@Param() getParamS3ObjectDto: GetParamS3ObjectDto) {
    return this.s3Service.removeFile(getParamS3ObjectDto);
  }

  @Get('files/:site/:key')
  getObject(
    @Param() getParamS3ObjectDto: GetParamS3ObjectDto,
    @Query() searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    return this.s3Service.getBase64Object(
      getParamS3ObjectDto,
      searchParamS3ObjectDto,
    );
  }
}
