import { CreatePoliceReportDto } from 'src/application/legacy-claim-declaration/police-report/dto/create.police-report.dto';

export const PoliceReportData: CreatePoliceReportDto[] = [
  {
    policeStationReference: '1',
    policeReportNumber: '',
    hasACourtDate: true,
    reportDate: new Date(),
    alcoholTestConducted: true,
    InjuriesOcurred: false,
  },
  {
    policeStationReference: '2',
    policeReportNumber: '',
    hasACourtDate: true,
    reportDate: new Date(),
    alcoholTestConducted: true,
    InjuriesOcurred: false,
  },
];
