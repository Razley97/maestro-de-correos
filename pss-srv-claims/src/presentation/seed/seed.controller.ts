import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import csvParser from 'csv-parser';
import { Response } from 'express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import { SeedService } from 'src/application/seed/seed.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Get()
  executeSeed() {
    return this.seedService.run();
  }

  @Post('history')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './assets',
      }),
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Res() response: Response,
  ) {
    try {
      // Validamos que venga un archivo en la request
      if (!file) {
        throw new BadRequestException('La petición no contiene un archivo');
      }

      // Lista de archivos admitidos
      const array_of_allowed_files = ['csv'];
      // Obtener la extensión de el archivo que viene en la request
      const file_extension = file.originalname.slice(
        ((file.originalname.lastIndexOf('.') - 1) >>> 0) + 2,
      );

      // Verificar que la extensión obtenida esté incluida en la lista de permitidos
      if (!array_of_allowed_files.includes(file_extension)) {
        fs.unlink(`${file.destination}/${file.filename}`, (err) => {
          if (err) {
            console.log(err);
          }
        });
        throw new BadRequestException(
          'Debe subir un archivo con extensión csv',
        );
      }

      const results: any[] = [];
      const filePath = `${file.destination}/${file.filename}`;

      fs.createReadStream(filePath, { encoding: 'utf-8' })
        .pipe(csvParser({ separator: ',' }))
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          console.log('results ', results);
          try {
            const result = await this.seedService.loadHistoy(results);
            response.status(200).json(result);
          } catch (error) {
            console.error('Error al cargar el historico:', error);
            response.status(error?.status || 500).json({
              status: error?.status || 500,
              message:
                error?.response?.message ||
                error?.message ||
                'Error interno del servidor',
            });
          } finally {
            fs.unlink(filePath, (err) => {
              if (err) {
                console.log(err);
                return;
              }
            });
          }
        })
        .on('error', (error) => {
          console.error('Error al leer el archivo:', error);
          response.status(500).json({
            status: 500,
            message: 'Error al procesar el archivo CSV',
          });
          fs.unlink(filePath, (err) => {
            if (err) {
              console.log(err);
            }
          });
        });
    } catch (error) {
      console.error('Error al procesar la petición:', error);
      response.status(error?.status || 500).json({
        status: error?.status || 500,
        message: error?.message || 'Error interno del servidor',
      });
    }
  }
}
