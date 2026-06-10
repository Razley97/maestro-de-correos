import { Body, Controller, Post } from '@nestjs/common';
import { ApiKeyService } from 'src/application/black-list/api-key/api-key.service';

@Controller('api-key')
export class ApiKeyController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Post()
  validateApiKey(@Body() body: any) {
    return this.apiKeyService.validate(body);
  }
}
