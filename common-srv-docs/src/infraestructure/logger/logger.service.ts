import { Injectable, Logger } from '@nestjs/common';
import 'colors';
import { RequestLoggerMiddleware } from '../middlewares/request-logger.middleware';

@Injectable()
export class LoggerService {
  private logger: Logger;

  async customInfo(prefix: string, message?: Record<string, any>) {
    const requestUrl = RequestLoggerMiddleware.getRequestUrl();
    const requestMethod = RequestLoggerMiddleware.getRequestMethod();

    this.logger = new Logger(`${prefix}`);

    try {
      this.logger.log(
        `[${requestUrl.magenta}, ${requestMethod.cyan}] ${JSON.stringify(
          message,
        )}`.white,
      );
    } catch (error) {
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }

  async customError(prefix: string, message: Record<string, any>) {
    this.logger = new Logger(prefix);
    try {
      this.logger.error(JSON.stringify(message));
    } catch (error) {
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }
}
