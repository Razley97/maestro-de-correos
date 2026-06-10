import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { CreateClaimDto } from 'src/application/v1/claim-declaration/claim/dto/create.claim.dto';
import { GetCustomerDto } from 'src/application/v1/claim-declaration/declarant/dto/get.customer.dto';
import { GetPublicCustomerDto } from 'src/application/v1/claim-declaration/declarant/dto/get.public-customer.dto';
import { TemporalGetDto } from 'src/application/v1/claim-declaration/document/dto/get.temporal-url.dto';
import { TemporalSearchDto } from 'src/application/v1/claim-declaration/document/dto/search.temporal-files.dto';
import { TemporalBase64UploadDto } from 'src/application/v1/claim-declaration/document/dto/upload.base64-file.dto';
import { TemporalUploadDto } from 'src/application/v1/claim-declaration/document/dto/upload.temporal-file.dto';
import { handleAxiosExceptions } from '../exceptions/axios-exception';
import { parseFilesToFormData } from '../utils/forma-data-parser.utils';
import { objectToQueryString } from '../utils/query-parser.utils';

@Injectable()
export class PssSrvClaimsService {
  constructor(private readonly httpService: HttpService) {}

  // Claims

  async validateApiKey(apiKey: string) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_PROTECTED_CLAIM_URL}/api/api-key`,
        { apiKey },
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async trackingDocumentsByShortId(shortId: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims/tracking/${shortId}`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getShortId() {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims/short-id`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findByClaimTypeId(id: string) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims/causes/${id}`,
      );

      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async findClaimTypes(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims/types`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async createClaim({ reCaptcha, ...rest }: CreateClaimDto) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims`,
        rest,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  // Documents

  async uploadTemporalDocument(
    { documentType, filename }: TemporalUploadDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      const formData = parseFilesToFormData(files);
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/temporal/${documentType}?filename=${filename}`,
        formData,
        { headers: { ...formData.getHeaders() } },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async uploadBase64TemporalDocument({
    documentType,
    filename,
    buffer,
    contentType,
  }: TemporalBase64UploadDto) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/base64/temporal/${documentType}?filename=${filename}`,
        {
          contentType,
          buffer,
        },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async uploadBase64PSSDocument({
    documentType,
    filename,
    buffer,
    contentType,
    documentId,
  }: TemporalBase64UploadDto) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/base64/portal-seguros-y-siniestros/${documentType}?filename=${filename}&documentId=${documentId}`,
        {
          contentType,
          buffer,
        },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async updateTemporalDocument(
    { documentType, filename }: TemporalUploadDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      const formData = parseFilesToFormData(files);
      const { data } = await this.httpService.axiosRef.put(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/temporal/${documentType}?filename=${filename}`,
        formData,
        { headers: { ...formData.getHeaders() } },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getTemporalPresignedUrl(temporalGetDto: TemporalGetDto) {
    try {
      const queryString = objectToQueryString(temporalGetDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/temporal?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async searchOnTemporalFolder(temporalSearchDto: TemporalSearchDto) {
    try {
      const queryString = objectToQueryString(temporalSearchDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/temporal/search?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getCustomerData({ deviceId, customerIdentityNumber }: GetCustomerDto) {
    try {
      const url =
        'https://prod-04.brazilsouth.logic.azure.com:443/workflows/18009a091dc94d75812c0b5e40c58ab1/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2ftriggers%2fmanual%2frun&sv=1.0&sig=gH655ZMD2GowKUUvE_cb89KxYQYEAiYxcadisAtVb8w';

      const { data } = await this.httpService.axiosRef.post(url, {
        Patente: deviceId,
        Rut_Cliente: customerIdentityNumber,
      });
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getPublicCustomerData({
    customerIdentityNumber,
  }: GetPublicCustomerDto) {
    try {
      const url =
        'https://prod-22.brazilsouth.logic.azure.com:443/workflows/eb017dd05b1b4425ab7dabd32c599ff9/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2ftriggers%2fmanual%2frun&sv=1.0&sig=ybGvWnaniO81_oqPkWm3Dj529hJgXG_dB1mlbmLnCh0';

      const { data } = await this.httpService.axiosRef.post(url, {
        Rut_Cliente: customerIdentityNumber,
      });
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getBase64ObjectFromTemporalFolder(temporalSearchDto: TemporalGetDto) {
    try {
      const queryString = objectToQueryString(temporalSearchDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/view?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async getBase64ObjectFromPSSFolder(temporalSearchDto: TemporalGetDto) {
    try {
      const queryString = objectToQueryString(temporalSearchDto);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/documents/view/pss?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async postTheftNotification(body: any) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/vehicles/theft-notification`,
        body,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async verify(query: any) {
    try {
      const queryString = objectToQueryString(query);
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/thefts/verify?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
