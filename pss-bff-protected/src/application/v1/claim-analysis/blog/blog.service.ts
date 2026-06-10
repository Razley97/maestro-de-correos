import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { UserDecorator } from 'src/infraestructure/auth/decorators/get-user.decorator';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { handleAxiosExceptions } from 'src/infraestructure/exceptions/axios-exception';
import { CreateBlogDto } from './dto/create.blog.dto';

@Injectable()
export class BlogService {
  constructor(private readonly httpService: HttpService) {}

  async findAllByClaimId(query: Record<string, any>, claimId: string) {
    const queryString = objectToQueryString(query);
    try {
      const { data } = await this.httpService.axiosRef.get(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/blogs/${claimId}?${queryString}`,
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }

  async create(createBlogDto: CreateBlogDto, user: UserDecorator) {
    try {
      const { data } = await this.httpService.axiosRef.post(
        `${process.env.PSS_SERV_CLAIMS_URL}/api/claims-analysis/blogs`,
        { ...createBlogDto, ...user },
      );
      return data;
    } catch (error) {
      handleAxiosExceptions(error);
    }
  }
}
