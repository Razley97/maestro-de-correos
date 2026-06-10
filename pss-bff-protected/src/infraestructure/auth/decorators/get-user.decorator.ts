import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

export interface UserDecorator {
  userId: string;
  role: string;
  WorkerResponsible_PersonnelNumber: string;
}

export const GetUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const userId = req.userId;
    const role = req.userRole;

    if (!userId)
      throw new InternalServerErrorException('User not found (request)');

    const user = {
      userId,
      role,
    };

    return !data ? user : user[data];
  },
);
