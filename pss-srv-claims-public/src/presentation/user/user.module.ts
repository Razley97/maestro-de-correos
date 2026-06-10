import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from 'src/application/user/user.service';
import { User } from 'src/domain/user/user.entity';
import { AMAdminService } from 'src/infraestructure/external-services/am-serv-admin/am-srv-admin.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { UserController } from './controllers/user.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User]), HttpModule],
  providers: [LoggerService, AMAdminService, UserService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
