import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ClaimBlogService } from 'src/application/claim-analysis/blog/claim-blog.service';
import { BodyBlogDto } from 'src/application/claim-analysis/blog/dto/body.blog.dto';
import { BlogPaginationDto } from 'src/application/claim-analysis/blog/dto/pagination.blog.dto';

@Controller('claims-analysis')
export class ClaimBlogController {
  constructor(private readonly claimBlogService: ClaimBlogService) {}

  @Get('blogs/:claimId')
  findAllByClaimId(
    @Query() blogPaginationDto: BlogPaginationDto,
    @Param('claimId', ParseUUIDPipe) claimId: string,
  ) {
    return this.claimBlogService.findAllByClaim(blogPaginationDto, claimId);
  }

  @Post('blogs')
  create(@Body() bodyBlogDto: BodyBlogDto) {
    return this.claimBlogService.save(bodyBlogDto);
  }
}
