import { Injectable } from '@nestjs/common';
import { ClaimBlogService } from 'src/application/claim-analysis/blog/claim-blog.service';
import { ClaimDashboardService } from '../../../claim-analysis/dashboard/claim-dashboard.service';

@Injectable()
export class BlogSeedService {
  constructor(
    private readonly claimBlogService: ClaimBlogService,
    private readonly claimDashboardService: ClaimDashboardService,
  ) {}

  // async insert() {
  //   const declarants = initialData.blogs;
  //   const { claims } = await this.claimDashboardService.findAll({});
  //   const insertPromises = [];
  //   declarants.forEach((blog) =>
  //     insertPromises.push(
  //       this.claimBlogService.save({ ...blog, claimId: claims[0].id }),
  //     ),
  //   );

  //   await Promise.all(insertPromises);
  // }

  async deleteTables() {
    await this.claimBlogService.deleteAll();
  }
}
