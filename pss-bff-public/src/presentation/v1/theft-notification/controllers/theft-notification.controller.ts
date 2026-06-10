import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CreateTheftNotificationDto } from 'src/application/v1/theft-notification/dto/create.theft.dto';
import { TheftNotificationService } from 'src/application/v1/theft-notification/theft-notification.service';
import { ApiKeyGuard } from 'src/infraestructure/guards/api-key.guard';

@Controller('v1/vehicles/theft-notification')
export class TheftNotificationController {
  constructor(
    private readonly theftNotificationService: TheftNotificationService,
  ) {}

  @Post()
  @UseGuards(ApiKeyGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  postTheftNotification(
    @Body() createTheftNotificationDto: CreateTheftNotificationDto,
  ) {
    return this.theftNotificationService.save(createTheftNotificationDto);
  }

  @Get('verify-associated-claim')
  @UseGuards(ApiKeyGuard)
  verify(@Query() query) {
    return this.theftNotificationService.verify(query);
  }
}
