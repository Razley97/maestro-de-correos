import { Controller, Get, Param, Post } from '@nestjs/common';
import { UserService } from '../../../application/user/user.service';

//TODO BOORRAR CONTROLLER
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUsers() {
    return this.userService.findByClaimsAnalystRole();
  }

  @Post(':id')
  postUser(@Param('id') id: string) {
    return this.userService.save(id);
  }
}
