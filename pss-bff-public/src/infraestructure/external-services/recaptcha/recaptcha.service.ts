import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RecaptchaService {
  constructor(private readonly httpService: HttpService) {}

  async validateToken(token: string): Promise<boolean> {
    const secret = process.env.RECAPTCHA_SECRET_KEY;

    try {
      if (process.env.RECAPTCHA_VALIDATION_TURN_ON.toUpperCase() === 'DISABLED')
        return await Promise.resolve(true);

      const { data } = await this.httpService.axiosRef.post(
        `https://www.google.com/recaptcha/api/siteverify?secret=${secret}&response=${token}`,
      );

      return data.success;
    } catch (error) {
      console.log(error);
    }
  }
}
