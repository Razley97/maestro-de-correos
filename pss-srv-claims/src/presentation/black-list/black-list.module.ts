import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiKeyService } from 'src/application/black-list/api-key/api-key.service';
import { ApiKey } from 'src/domain/black-list/api-key.entity';
import { ApiKeyController } from './controllers/api-key.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ApiKey])],
  providers: [ApiKeyService],
  controllers: [ApiKeyController],
})
export class BlackListModule {}
