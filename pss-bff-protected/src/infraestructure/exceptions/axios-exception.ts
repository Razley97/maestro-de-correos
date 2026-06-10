import {
  HttpException,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';

export const handleAxiosExceptions = (error) => {
  if (error.response) {
    console.log(error.response.data);
    throw new HttpException(error.response.data, error.response.status);
  } else if (error.request) {
    console.log(error.request);
    throw new ServiceUnavailableException();
  } else {
    console.log(error.message);
    throw new InternalServerErrorException('please chek your server logs');
  }
};
