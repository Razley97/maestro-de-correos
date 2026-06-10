import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { DocumentService } from 'src/application/v1/claim-declaration/document/document.service';
import { TemporalGetDto } from 'src/application/v1/claim-declaration/document/dto/get.temporal-url.dto';
import { TemporalSearchDto } from 'src/application/v1/claim-declaration/document/dto/search.temporal-files.dto';
import { TemporalBase64UploadDto } from 'src/application/v1/claim-declaration/document/dto/upload.base64-file.dto';
import { TemporalUploadDto } from 'src/application/v1/claim-declaration/document/dto/upload.temporal-file.dto';
import { ValidateFiles } from 'src/infraestructure/decorators/validate-file.decorator';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Get('documents/temporal/view')
  @UseGuards(ApiKeyGuard)
  viewOnTemporalFolder(@Query() temporalSearchDto: TemporalGetDto) {
    return this.documentService.getBase64Object(temporalSearchDto);
  }

  @Get('documents/pss/view')
  @UseGuards(ApiKeyGuard)
  viewOnPSSFolder(@Query() temporalSearchDto: TemporalGetDto) {
    return this.documentService.getBase64ObjectFromPSSFolder(temporalSearchDto);
  }

  @Post('documents/temporal/base64')
  @UseGuards(ApiKeyGuard)
  uploadBase64TemporalDocument(
    @Body() temporalUploadDto: TemporalBase64UploadDto,
  ) {
    return this.documentService.uploadBase64TemporalDocument(temporalUploadDto);
  }

  @Get('documents/temporal/search')
  @UseGuards(ApiKeyGuard)
  searchOnTemporalFolder(@Query() temporalSearchDto: TemporalSearchDto) {
    return this.documentService.searchOnTemporalFolder(temporalSearchDto);
  }

  @Get('documents/temporal')
  @UseGuards(ApiKeyGuard)
  getTemporalPresignedUrl(@Query() temporalGetDto: TemporalGetDto) {
    return this.documentService.getTemporalPresignedUrl(temporalGetDto);
  }

  @Post('documents/pss/base64')
  @UseGuards(ApiKeyGuard)
  uploadBase64PSSDocument(@Body() temporalUploadDto: TemporalBase64UploadDto) {
    return this.documentService.uploadBase64PSSDocument(temporalUploadDto);
  }

  @Post('documents/temporal')
  @UseGuards(ApiKeyGuard)
  @UseInterceptors(AnyFilesInterceptor())
  uploadTemporalDocument(
    @Body() temporalUploadDto: TemporalUploadDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
  ) {
    return this.documentService.uploadTemporalDocument(
      temporalUploadDto,
      files,
    );
  }

  @Put('documents/temporal')
  @UseGuards(ApiKeyGuard)
  @UseInterceptors(AnyFilesInterceptor())
  updateTemporalDocument(
    @Body() temporalUploadDto: TemporalUploadDto,
    @UploadedFiles() @ValidateFiles() files: Array<Express.Multer.File>,
  ) {
    return this.documentService.updateTemporalDocument(
      temporalUploadDto,
      files,
    );
  }
}
