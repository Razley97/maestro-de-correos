import { Injectable, Logger } from '@nestjs/common';
import 'colors';

@Injectable()
export class LoggerService {
  private logger: Logger;

  async customInfo(prefix: string, message?: Record<string, any>) {
    this.logger = new Logger(`${prefix}`);

    try {
      this.logger.log(JSON.stringify(message).white);
    } catch (error) {
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }

  async customError(prefix: string, message: Record<string, any>) {
    this.logger = new Logger(prefix);
    try {
      this.logger.error(JSON.stringify(message).red);
    } catch (error) {
      this.logger.warn('logger', `An error occurred: ` + error);
    }
  }
}
