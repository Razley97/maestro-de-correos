import { Body, Controller, Post } from '@nestjs/common';
import { CreateTheftNotificationDto } from 'src/application/theft-notification/dto/create.theft.dto';
import { TheftNotificationService } from 'src/application/theft-notification/theft/theft-notification.service';

@Controller('vehicles/theft-notification')
export class TheftNotificationController {
  constructor(
    private readonly theftNotificationService: TheftNotificationService,
  ) {}

  @Post()
  postTheftNotification(
    @Body() createTheftNotificationDto: CreateTheftNotificationDto,
  ) {
    return this.theftNotificationService.save(createTheftNotificationDto);
  }
}
