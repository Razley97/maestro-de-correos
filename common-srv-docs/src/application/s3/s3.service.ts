import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/infraestructure/common/base.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { CopyParamS3ObjectDto } from './dto/copy.s3-object.dto';
import { GetParamS3ObjectDto } from './dto/get.s3-object.dto';
import { PutParamS3ObjectDto } from './dto/put.s3-object.dto';
import { SearchParamS3ObjectDto } from './dto/search.s3-object.dto';

@Injectable()
export class S3Service extends BaseService {
  private readonly client = new S3Client({
    region: process.env.S3_BUCKET_REGION,
  });

  constructor(private readonly logger: LoggerService) {
    super();
  }

  async getBase64Object(
    { key, ...rest }: CopyParamS3ObjectDto,
    searchParamS3ObjectDto: SearchParamS3ObjectDto,
  ) {
    const path = this.generatesS3Path(rest, searchParamS3ObjectDto);

    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `${path}/${key}`,
    });

    try {
      const { Body, ContentType, ContentLength } = await this.client.send(
        command,
      );

      const extension = key.split('.').pop() || '';
      const derivedContentType =
        this.getContentTypeFromExtension(extension) ?? ContentType;

      return {
        contentType: derivedContentType,
        size: ContentLength,
        filename: key,
        buffer: await Body.transformToString('base64'),
      };
    } catch (err) {
      console.error(err);
    }
  }

  async putObject(
    putParamS3ObjectDto: PutParamS3ObjectDto,
    searchParamS3ObjectDto: SearchParamS3ObjectDto,
    files: Array<Express.Multer.File>,
  ) {
    try {
      for (const file of files) {
        this.logger.customInfo(`${this.getNamespace()}.putObject START`, {
          filename: file.originalname,
        });

        const path = this.generatesS3Path(
          putParamS3ObjectDto,
          searchParamS3ObjectDto,
        );

        const command = new PutObjectCommand({
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `${path}/${file.originalname}`,
          Body: file.buffer,
        });

        const response = await this.client.send(command);
        this.logger.customInfo(`${this.getNamespace()}.putObject END`, {
          Uploaded: file.originalname,
          ETag: response.ETag,
        });
      }
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.putObject ERROR`, error);
    }
  }

  async createPresignedUrlWithClient(
    getParamS3ObjectDto: GetParamS3ObjectDto,
    { expiresIn = 3600, ...searchParamS3ObjectDto }: SearchParamS3ObjectDto,
  ) {
    try {
      const path = this.generatesS3Path(
        getParamS3ObjectDto,
        searchParamS3ObjectDto,
      );

      const headCommand = new HeadObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: path,
      });

      // Check if the object exists
      try {
        const response = await this.client.send(headCommand);
        // If the response status is 200, the object exists
        if (response.$metadata.httpStatusCode === 200) {
          const command = new GetObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: path,
          });

          const temporaryUrl = await getSignedUrl(this.client, command, {
            expiresIn,
          });

          this.logger.customInfo(
            `${this.getNamespace()}.createPresignedUrlWithClient END`,
            { temporaryUrl },
          );

          return { filename: path.split('/').pop(), url: temporaryUrl };
        }
      } catch (headError) {
        throw new NotFoundException(
          'S3 object not found:',
          searchParamS3ObjectDto.filename,
        );
      }
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.createPresignedUrlWithClient ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
    }
  }

  async copyFileFromTemporalFolder(
    { site, key }: CopyParamS3ObjectDto,
    { filename, folder, subFolder }: SearchParamS3ObjectDto,
  ) {
    let path = `${site}`;
    if (folder) path = `${site}/${folder}`;
    if (folder && subFolder) path = `${site}/${folder}/${subFolder}`;

    const command = new CopyObjectCommand({
      CopySource: `${process.env.S3_BUCKET_NAME}/temporal/${filename}`,
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `${path}/${key}`,
    });
    try {
      const { CopyObjectResult } = await this.client.send(command);
      this.logger.customInfo(`${this.getNamespace()}.putObject END`, {
        Updated: CopyObjectResult.LastModified,
        ETag: CopyObjectResult.ETag,
      });
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.copyFileFromTemporalFolder ERROR`,
        error,
      );
      throw new NotFoundException('S3 object not found');
    }
  }

  async searchFiles(
    { site }: GetParamS3ObjectDto,
    { keyword, folder, subFolder }: SearchParamS3ObjectDto,
  ): Promise<string[]> {
    let path = `${site}`;
    if (folder) path = `${site}/${folder}`;
    if (folder && subFolder) path = `${site}/${folder}/${subFolder}`;
    const params = {
      Bucket: process.env.S3_BUCKET_NAME,
      Prefix: `${path}/`,
    };

    try {
      const data = await this.client.send(new ListObjectsV2Command(params));
      const fileList = [];

      if (data.Contents) {
        for (const file of data.Contents) {
          const key = file.Key || '';
          if (key.includes(keyword)) {
            fileList.push({
              filename: key.split('/').pop(),
              lastModified: file.LastModified,
            });
          }
        }
      }

      return fileList.sort((a, b) => b.lastModified - a.lastModified);
    } catch (error) {
      console.error('Error searching in S3:', error);
      throw error;
    }
  }

  async putBase64Object(
    putParamS3ObjectDto: PutParamS3ObjectDto,
    searchParamS3ObjectDto: SearchParamS3ObjectDto,
    body: any,
  ) {
    const buf = Buffer.from(
      body.buffer.replace(/^data:application\/\w+;base64,/, ''),
      'base64',
    );
    const path = this.generatesS3Path(
      putParamS3ObjectDto,
      searchParamS3ObjectDto,
    );

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `${path}`,
      Body: buf,
      ContentEncoding: 'base64',
      ContentType: body?.contentType,
    });

    const response = await this.client.send(command);
    console.log(response);
    return { message: 'ok' };
  }

  async removeFile({ key, site }: GetParamS3ObjectDto) {
    const command = new DeleteObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `${site}/${key}`,
    });

    try {
      await this.client.send(command);
      console.log(`${site}/${key} has been removed`);
    } catch (err) {
      console.error(err);
    }
  }

  private generatesS3Path(
    { site }: PutParamS3ObjectDto | CopyParamS3ObjectDto,
    { folder, subFolder, filename }: SearchParamS3ObjectDto,
  ) {
    if (folder && subFolder && filename)
      return `${site}/${folder}/${subFolder}/${filename}`;
    if (folder && subFolder) return `${site}/${folder}/${subFolder}`;
    if (folder && filename) return `${site}/${folder}/${filename}`;
    if (folder) return `${site}/${folder}`;
    if (filename) return `${site}/${filename}`;

    return `${site}`;
  }

  private getContentTypeFromExtension = (extension: string): string => {
    const mimeTypes: { [key: string]: string } = {
      // Imágenes
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      bmp: 'image/bmp',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      ico: 'image/vnd.microsoft.icon',

      // Documentos
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',

      // Texto
      txt: 'text/plain',
      csv: 'text/csv',
      html: 'text/html',
      htm: 'text/html',
      css: 'text/css',
      js: 'application/javascript',
      json: 'application/json',
      xml: 'application/xml',
      yaml: 'application/x-yaml',

      // Video
      mp4: 'video/mp4',
      avi: 'video/x-msvideo',
      mkv: 'video/x-matroska',
      mov: 'video/quicktime',
      webm: 'video/webm',
      flv: 'video/x-flv',

      // Audio
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      ogg: 'audio/ogg',
      flac: 'audio/flac',
      aac: 'audio/aac',
      m4a: 'audio/mp4',

      // Aplicaciones
      exe: 'application/vnd.microsoft.portable-executable',
      zip: 'application/zip',
      rar: 'application/vnd.rar',
      tar: 'application/x-tar',
      gz: 'application/gzip',
      sevenzip: 'application/x-7z-compressed',

      // Otros
      swf: 'application/x-shockwave-flash',
      eot: 'application/vnd.ms-fontobject',
      ttf: 'font/ttf',
      woff: 'font/woff',
      woff2: 'font/woff2',
    };

    return mimeTypes[extension.toLowerCase()] || null;
  };
}
