import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { RecaptchaService } from 'src/infraestructure/external-services/recaptcha/recaptcha.service';

@Injectable()
@ValidatorConstraint({ name: 'ValidateRecaptcha', async: true })
export class ValidateRecaptcha implements ValidatorConstraintInterface {
  constructor(private readonly recaptchaService: RecaptchaService) {}
  async validate(
    recaptcha: string,
    args: ValidationArguments,
  ): Promise<boolean> {
    return await this.recaptchaService.validateToken(recaptcha);
  }

  defaultMessage(args: ValidationArguments) {
    return 'reCaptcha is not valid!';
  }
}
