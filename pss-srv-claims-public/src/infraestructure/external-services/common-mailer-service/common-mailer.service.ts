import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import FormData from 'form-data';
import { SendMailDto } from 'src/infraestructure/common/send.mail.dto';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';

@Injectable()
export class CommonMailerService {
  private readonly baseUrl = process.env.COMMON_SRV_MAILER_URL;
  constructor(private readonly httpService: HttpService) {}

  async sendMail(
    { context = {}, ...sendMailDto }: SendMailDto,
    files?: Array<Express.Multer.File>,
  ) {
    try {
      const formData = this.parseFilesToFormData(files);
      formData.append('context', JSON.stringify(context));
      const queryString = this.objectToQueryString(sendMailDto);

      const { data } = await this.httpService.axiosRef.post(
        `${this.baseUrl}/api/mailer?${queryString}`,
        formData,
        { headers: { ...formData.getHeaders() } },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  private parseFilesToFormData(files: Array<Express.Multer.File>) {
    const formData = new FormData();
    if (!files) return formData;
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
