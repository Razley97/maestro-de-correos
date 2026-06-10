import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/domain/user/user.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { Repository } from 'typeorm';
import { AMAdminService } from '../../infraestructure/external-services/am-serv-admin/am-srv-admin.service';

@Injectable()
export class UserService extends BaseService<User> {
  private currentIndex: number;
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly amAdminService: AMAdminService,
  ) {
    super(userRepository);
    this.currentIndex = 0;
  }

  private async create(userId: string) {
    const { id, fullname, rut, email } = await this.findOneOnAMService(userId);

    return this.userRepository.create({
      id,
      fullname,
      rut,
      email,
    });
  }

  async save(id: string) {
    try {
      const createdUser = await this.create(id);

      const foundUser = await this.userRepository.findOne({
        where: { email: createdUser.email },
      });
      if (foundUser) {
        const mergedUser = this.userRepository.merge(foundUser, createdUser);
        return await this.userRepository.save(mergedUser);
      } else {
        return await this.userRepository.save(createdUser);
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async findByClaimsAnalystRole() {
    return await this.amAdminService.findByClaimsAnalystRole();
  }

  async findOneOnAMService(id: string) {
    return await this.amAdminService.findOne(id);
  }

  async getNextUser(): Promise<UserInterface | null> {
    const { items } = await this.amAdminService.findByClaimsAnalystRole();
    if (this.currentIndex < items.length) {
      const user = items[this.currentIndex];
      this.currentIndex++;
      return user;
    } else {
      this.currentIndex = 0;
      return items[this.currentIndex];
    }
  }
}
