import { HttpException, Injectable } from '@nestjs/common';
import { PssSrvClaimsService } from 'src/infraestructure/external-services/pss-srv-claims.service';
import { TemporalGetDto } from './dto/get.temporal-url.dto';
import { TemporalSearchDto } from './dto/search.temporal-files.dto';
import { TemporalBase64UploadDto } from './dto/upload.base64-file.dto';
import { TemporalUploadDto } from './dto/upload.temporal-file.dto';

@Injectable()
export class DocumentService {
  constructor(private readonly pssSrvClaimsService: PssSrvClaimsService) {}

  async uploadBase64TemporalDocument(
    temporalUploadDto: TemporalBase64UploadDto,
  ) {
    try {
      return await this.pssSrvClaimsService.uploadBase64TemporalDocument(
        temporalUploadDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async uploadBase64PSSDocument(temporalUploadDto: TemporalBase64UploadDto) {
    try {
      return await this.pssSrvClaimsService.uploadBase64PSSDocument(
        temporalUploadDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async uploadTemporalDocument(
    temporalUploadDto: TemporalUploadDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      return await this.pssSrvClaimsService.uploadTemporalDocument(
        temporalUploadDto,
        files,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async updateTemporalDocument(
    temporalUploadDto: TemporalUploadDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      return await this.pssSrvClaimsService.updateTemporalDocument(
        temporalUploadDto,
        files,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async getTemporalPresignedUrl(temporalGetDto: TemporalGetDto) {
    try {
      return await this.pssSrvClaimsService.getTemporalPresignedUrl(
        temporalGetDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async searchOnTemporalFolder(temporalSearchDto: TemporalSearchDto) {
    try {
      return await this.pssSrvClaimsService.searchOnTemporalFolder(
        temporalSearchDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async getBase64Object(temporalSearchDto: TemporalGetDto) {
    try {
      return await this.pssSrvClaimsService.getBase64ObjectFromTemporalFolder(
        temporalSearchDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async getBase64ObjectFromPSSFolder(temporalSearchDto: TemporalGetDto) {
    try {
      return await this.pssSrvClaimsService.getBase64ObjectFromPSSFolder(
        temporalSearchDto,
      );
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }
}
