import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import FormData from 'form-data';
import { ExportClaimDto } from 'src/application/claim-analysis/dashboard/dto/export.claim.dto';
import { CopyParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/copy.s3-object.dto';
import { GetParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/get.s3-object.dto';
import { SearchParamS3ObjectDto } from 'src/application/legacy-claim-declaration/document/dto/search.s3-object.dto';
import { S3Sites } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

@Injectable()
export class CommonDocsService {
  constructor(
    private readonly httpService: HttpService,
    private readonly logger: LoggerService,
  ) {}

  async uploadFiles(
    files: Array<Express.Multer.File>,
    site: string,
    searchParamS3ObjectDto?: SearchParamS3ObjectDto,
  ) {
    try {
      const queryString = this.objectToQueryString(searchParamS3ObjectDto);

      this.logger.customInfo(`CommonDocsService.uploadFiles`, {
        queryString,
      });

      const formData = this.parseFilesToFormData(files);

      const { data } = await this.httpService.axiosRef.post(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/files/${site}?${queryString}`,
        formData,
        { headers: { ...formData.getHeaders() } },
      );

      return data;
    } catch (error) {
      console.log(error);
      handleAxiosExceptions(error);
    }
  }

  async getPresignedUrl(
    { site = S3Sites.PSS }: GetParamS3ObjectDto,
    searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    const queryString = this.objectToQueryString(searchParamS3ObjectDto);

    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/files/${site}?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getObject({
    filename,
    ...searchParamS3ObjectDto
  }: SearchParamS3ObjectDto) {
    const queryString = this.objectToQueryString(searchParamS3ObjectDto);

    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/files/${S3Sites.PSS}/${filename}?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async copyFileFromTemporalFolder(
    { site = S3Sites.PSS, key }: CopyParamS3ObjectDto,
    searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    try {
      const queryString = this.objectToQueryString(searchParamS3ObjectDto);

      const { data } = await this.httpService.axiosRef.put(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/files/${site}/${key}?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async searchOnTemporalFolder({ keyword }: SearchParamS3ObjectDto) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/files/search/temporal?keyword=${keyword}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async exportObjectListToExcel(exportClaimDto: ExportClaimDto) {
    console.log('exportClaimDto', exportClaimDto);
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.COMMON_SRV_DOCS_URL}/api/storage/exports/xlsx`,
        exportClaimDto,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  private parseFilesToFormData(files: Array<Express.Multer.File>) {
    const formData = new FormData();

    // Append each file to the FormData object
    files.forEach((file, index) => {
      formData.append(`file${index}`, file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });
    });

    return formData;
  }

  private objectToQueryString(query: Record<string, any>): string {
    if (!query) return '';
    const queryString = Object.keys(query)
      .map(
        (key) => `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`,
      )
      .join('&');
    return queryString;
  }
}
