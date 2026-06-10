import { CreateVehicleApiDto } from 'src/application/legacy-claim-declaration/vehicle/dto/create.vehicle-api.dto';

export const vehiclesSeedData: CreateVehicleApiDto[] = [
  {
    deviceId: 'LVGP64',
    year: '2020',
    model: 'BERLINGO',
    brand: 'CITROEN',
    customerIdentityNumber: '96722400-6',
    customerName: 'PACIFICO CABLE SPA',
  },
  {
    deviceId: 'RHCD47',
    year: '2021',
    model: 'V700_CITY',
    brand: 'RAM',
    customerIdentityNumber: '76749017-8',
    customerName: 'ZENER AUSTRAL LIMITADA',
  },
  {
    deviceId: 'RRLF25',
    year: '2022',
    model: 'BERLINGO',
    brand: 'CITROEN',
    customerIdentityNumber: '76360903-0',
    customerName: 'RENTOKIL INITIAL CHILE SPA',
  },
];
