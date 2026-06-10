import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import * as XLSX from 'xlsx';
import { ExportExcelDto } from './dto/export.xlsx.dto';

@Injectable()
export class XlsxService extends BaseService {
  private readonly client = new S3Client({
    region: process.env.S3_BUCKET_REGION,
  });

  constructor(private readonly logger: LoggerService) {
    super();
  }

  async exportToExcel({ data, site, filename }: ExportExcelDto) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    const excelBuffer = XLSX.write(workbook, { type: 'buffer' });
    const key = `${site}/exported-documents/${filename}.xlsx`;
    const putCommand = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      Body: excelBuffer,
      ContentType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Set content type here
    });

    try {
      // Upload the document to S3
      await this.client.send(putCommand);

      const getCommand = new GetObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
      });

      const signedUrl = await getSignedUrl(this.client, getCommand, {
        expiresIn: 3600,
      });

      this.logger.customInfo(
        `${this.getNamespace()}.createPresignedUrlWithClient END`,
        { signedUrl },
      );
      return { url: signedUrl };
    } catch (error) {
      throw error;
    }
  }
}
