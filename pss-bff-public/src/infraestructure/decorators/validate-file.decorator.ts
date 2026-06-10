import {
  BadRequestException,
  ExecutionContext,
  createParamDecorator,
} from '@nestjs/common';

export const ValidateFiles = createParamDecorator(
  async (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const files = request.files;

    if (!files || files.length === 0) {
      throw new BadRequestException('No files were uploaded.');
    }

    if (files.length > 6) {
      throw new BadRequestException('the number of files exceeds the maximum');
    }

    return files;
  },
);
