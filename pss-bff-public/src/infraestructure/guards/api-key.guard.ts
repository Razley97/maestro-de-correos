import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CryptoJsService } from '../external-services/crypto/crypto.service';
import { PssSrvClaimsService } from '../external-services/pss-srv-claims.service';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly apiKeyService: CryptoJsService,
    private readonly loggerService: LoggerService,
    private readonly pssSrvClaimsService: PssSrvClaimsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest();
      const apiKey = request.headers['x-api-key'];

      if (!apiKey) {
        throw new UnauthorizedException('API key is missing');
      }

      await this.pssSrvClaimsService.validateApiKey(apiKey);

      // Realiza la validación comparando la API key con la almacenada
      const valid = this.apiKeyService.validateApiKey(apiKey);
      if (!valid) {
        throw new UnauthorizedException('Invalid API key');
      }

      return true;
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }
}
