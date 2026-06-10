import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private static requestUrl: string;
  private static requestMethod: string;

  use(req: Request, res: Response, next: () => void) {
    RequestLoggerMiddleware.requestUrl = req.originalUrl;
    RequestLoggerMiddleware.requestMethod = req.method;
    next();
  }

  static getRequestUrl(): string {
    return RequestLoggerMiddleware.requestUrl;
  }

  static getRequestMethod(): string {
    return RequestLoggerMiddleware.requestMethod;
  }
}
