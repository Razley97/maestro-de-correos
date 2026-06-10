import {
  BadRequestException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';

export const handleAxiosExceptions = (error) => {
  //TODO: CUSTOM LOG MESSAGES
  if (error.response) {
    throw new HttpException(error.response.data, error.response.status);
  } else if (error.request) {
    console.log(error.request);
    throw new BadRequestException();
  } else {
    console.log(error.message);
    throw new InternalServerErrorException('Please chek your server logs');
  }
  // console.log(error.config);
};
