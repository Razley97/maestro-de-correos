import { Body, Controller, Post } from '@nestjs/common';
import { ExportExcelDto } from 'src/application/s3/dto/export.xlsx.dto';
import { XlsxService } from '../../application/s3/xlsx.service';

@Controller('storage')
export class XlsxController {
  constructor(private readonly xlsxService: XlsxService) {}

  @Post('exports/xlsx')
  exportToExcel(@Body() exportExcelDto: ExportExcelDto) {
    return this.xlsxService.exportToExcel(exportExcelDto);
  }
}
