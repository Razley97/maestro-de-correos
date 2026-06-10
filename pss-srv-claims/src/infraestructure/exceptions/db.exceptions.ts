import {
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';

export const handleDBExceptions = (error: any) => {
  console.log(error);
  if (error.code === '23505')
    throw new UnprocessableEntityException(error.detail);
  throw new InternalServerErrorException('Unexpected error, check server logs');
};
