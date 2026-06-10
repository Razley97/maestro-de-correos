import { Injectable } from '@nestjs/common';
import moment from 'moment-timezone';
import log from 'npmlog';

console.log(log);
@Injectable()
export class LoggerService {
  async customInfo(prefix: string, message: Record<string, any>) {
    try {
      const dateFormat = moment().tz(process.env.TIMEZONE).toString();
      log.info(dateFormat, prefix, JSON.stringify(message));
    } catch (error) {
      log.warn('logger', `An error occurred: ` + error);
    }
  }

  async customError(prefix: string, message: Record<string, any>) {
    try {
      const dateFormat = moment().tz(process.env.TIMEZONE).toString();
      log.error(dateFormat, prefix, JSON.stringify(message));
    } catch (error) {
      console.log(
        '🚀 ~ file: logger.service.ts:22 ~ LoggerService ~ customError ~ error:',
        error,
      );
      log.warn('logger', `An error occurred: ` + error);
    }
  }
}
