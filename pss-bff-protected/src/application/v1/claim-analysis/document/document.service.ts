import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { UserDecorator } from 'src/infraestructure/auth/decorators/get-user.decorator';
import { parseFilesToFormData } from 'src/infraestructure/common/utils/form-data-parser.utils';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import {
  GetDocumentByCodeDto,
  GetDocumentByIdDto,
} from './dto/get.document-by-code.dto';
import { PublicDocumentQueryDto } from './dto/get.query-public-document.dto';
import { PssParamsDto } from './dto/pss-param.dto';
import { PutDocumentEntityDto } from './dto/put.document-entity.dto';

@Injectable()
export class DocumentService {
  constructor(private readonly httpService: HttpService) {}

  async getDocumentById(getDocumentByCodeDto: GetDocumentByIdDto) {
    try {
      const queryString = objectToQueryString(getDocumentByCodeDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/view/pss?${queryString}`,
      );
      if (!data.filename) throw new NotFoundException('Not found document');
      return data;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      handleAxiosExceptions(error);
    }
  }

  async getDocumentByCode(getDocumentByCodeDto: GetDocumentByCodeDto) {
    try {
      const queryString = objectToQueryString(getDocumentByCodeDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getAnexoA(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/documents/sharepoint/${claimId}`,
      );
      return data;
    } catch (error) {
      console.log(error);
      handleAxiosExceptions(error);
    }
  }

  async getAnexoAsync(claimId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/documents/sharepoint_async/${claimId}`,
      );
      return data;
    } catch (error) {
      console.log(error);
      handleAxiosExceptions(error);
    }
  }

  async toggleRequired(documentId: string, { userId, role }: UserDecorator) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/manage/documents/${documentId}?userId=${userId}&role=${role}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async uploadPublicDocument(
    { documentId, userId, role }: PssParamsDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      const formData = parseFilesToFormData(files);
      let url = `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents-client/portal-seguros-y-siniestros/${documentId}`;
      if (userId) {
        url += `?userId=${userId}&role=${role}`;
      }
      const { data } = await this.httpService.axiosRef.post(url, formData, {
        headers: { ...formData.getHeaders() },
      });
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async uploadDocument(
    { documentId, userId, role }: PssParamsDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      const formData = parseFilesToFormData(files);
      let url = `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/portal-seguros-y-siniestros/${documentId}`;
      if (userId) {
        url += `?userId=${userId}&role=${role}`;
      }
      const { data } = await this.httpService.axiosRef.post(url, formData, {
        headers: { ...formData.getHeaders() },
      });
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getPresignedUrl({ documentId }: PssParamsDto) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/portal-seguros-y-siniestros/${documentId}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getPublicPresignedUrl(queryDto: PublicDocumentQueryDto) {
    try {
      const queryString = objectToQueryString(queryDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/public/portal-seguros-y-siniestros?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getAnexoAPresignedUrl(queryDto: PublicDocumentQueryDto) {
    try {
      const queryString = objectToQueryString(queryDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/anexoa?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async updateDocument(
    { documentId }: PssParamsDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      const formData = parseFilesToFormData(files);
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents/portal-seguros-y-siniestros/${documentId}`,
        formData,
        { headers: { ...formData.getHeaders() } },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async updateDocumentEntity(
    documentId: string,
    updateDocumentDto: PutDocumentEntityDto,
    { userId, role }: UserDecorator,
  ) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents-entity/${documentId}?userId=${userId}&role=${role}`,
        updateDocumentDto,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async updatePublicDocumentEntity(
    documentId: string,
    updateDocumentDto: PutDocumentEntityDto,
  ) {
    try {
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claim-analysis/documents-entity/public/${documentId}`,
        updateDocumentDto,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
