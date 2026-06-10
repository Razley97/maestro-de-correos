import { Controller, Get, Query } from '@nestjs/common';
import { VerifyTheftDto } from 'src/application/claim-declaration/theft/dto/verify.theft.dto';
import { TheftService } from 'src/application/claim-declaration/theft/theft.service';

@Controller('thefts')
export class TheftController {
  constructor(private readonly theftService: TheftService) {}

  @Get('verify')
  async verify(@Query() verifyTheftDto: VerifyTheftDto) {
    const existingTheft =  await this.theftService.verify(verifyTheftDto);
    return {
      theftId: existingTheft.id,
    };
  }
}
