import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from 'src/application/v1/auth/auth.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

@Module({
  imports: [HttpModule],
  providers: [AuthService, LoggerService, ConfigService],
  exports: [AuthService],
})
export class AuthModule {}
