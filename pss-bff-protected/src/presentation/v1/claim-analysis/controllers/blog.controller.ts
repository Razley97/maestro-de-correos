import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BlogService } from 'src/application/v1/claim-analysis/blog/blog.service';
import { CreateBlogDto } from 'src/application/v1/claim-analysis/blog/dto/create.blog.dto';
import {
  GetUser,
  UserDecorator,
} from 'src/infraestructure/auth/decorators/get-user.decorator';
import { RequirePermissions } from 'src/infraestructure/auth/decorators/require-permissions.decorator';
import { PSSPermissions } from 'src/infraestructure/auth/enums/pss-permissions.enum';
import { PermissionGuard } from 'src/infraestructure/auth/guards/permission.guard';

@Controller('v1')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get('claims/blogs/:claimId')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_VIEW)
  @UseGuards(PermissionGuard)
  getBlogs(@Query() query, @Param('claimId', ParseUUIDPipe) claimId: string) {
    return this.blogService.findAllByClaimId(query, claimId);
  }

  @Post('claims/blogs')
  @RequirePermissions(PSSPermissions.PSS_CLAIM_ANALYSIS_EDIT)
  @UseGuards(PermissionGuard)
  create(@Body() createBlogDto: CreateBlogDto, @GetUser() user: UserDecorator) {
    return this.blogService.create(createBlogDto, user);
  }
}
