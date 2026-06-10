import {
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiKey } from 'src/domain/black-list/api-key.entity';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { Repository } from 'typeorm';

@Injectable()
export class ApiKeyService {
  @InjectRepository(ApiKey)
  private readonly apiKeyRepository: Repository<ApiKey>;

  async validate({ apiKey }: any) {
    try {
      const foundApiKey = await this.apiKeyRepository.findOne({
        where: { apiKey },
      });

      if (foundApiKey) {
        throw new UnauthorizedException('The api Key is not valid');
      } else {
        await this.insertApiKey(apiKey);
      }

      return true;
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async insertApiKey(apiKey: any) {
    try {
      const createdApiKey = this.apiKeyRepository.create({ apiKey });
      await this.apiKeyRepository.save(createdApiKey);
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }
}
