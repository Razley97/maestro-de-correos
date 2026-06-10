import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger(LoggerService.name);
  async customInfo(prefix: string, message: Record<string, any>) {
    try {
      this.logger.log(prefix, JSON.stringify(message));
    } catch (error) {
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }

  async customError(prefix: string, message: Record<string, any>) {
    try {
      this.logger.error(prefix, JSON.stringify(message));
    } catch (error) {
      console.log(
        '🚀 ~ file: logger.service.ts:22 ~ LoggerService ~ customError ~ error:',
        error,
      );
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }
}
