import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { AppService } from '../application/app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Throttle({ default: { limit: 1, ttl: 60000 } })
  @Get()
  /* @Throttle It allows setting a request limit
      In this case, 3 requests per minute.
  */
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('status')
  getStatus() {
    return { message: 'pss-bff-protected is ok' };
  }

  @Get('v1/seed')
  runSeed() {
    return this.appService.seed();
  }

  @Post('v1/seed/history')
  @UseInterceptors(FileInterceptor('file'))
  runLoadHistory(@UploadedFile() file: Express.Multer.File) {
    console.log(file);
    return this.appService.loadHistory(file);
  }
}
