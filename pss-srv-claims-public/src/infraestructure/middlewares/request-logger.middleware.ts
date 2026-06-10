import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { LoggerService } from '../logger/logger.service';
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly excludedPaths = ['/api/status'];
  constructor(private readonly logger: LoggerService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, body, params, query } = req;

    if (this.shouldExcludePath(originalUrl)) {
      next();
      return;
    }
    this.logger.customInfo(originalUrl, {
      method,
      body,
      params,
      query,
    });

    next();
  }

  private shouldExcludePath(url: string): boolean {
    return this.excludedPaths.some((path) => url.startsWith(path));
  }
}
