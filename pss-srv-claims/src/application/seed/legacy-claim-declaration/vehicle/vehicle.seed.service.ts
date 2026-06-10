import { Injectable } from '@nestjs/common';
import { VehicleService } from '../../../legacy-claim-declaration/vehicle/vehicle.service';
import { vehiclesSeedData } from './vehicle.data';

@Injectable()
export class VehicleSeedService {
  constructor(private readonly vehicleService: VehicleService) {}

  async insert() {
    const insertPromises = [];

    vehiclesSeedData.forEach((vehicle) =>
      insertPromises.push(this.vehicleService.create(vehicle)),
    );
    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.vehicleService.deleteAll();
  }
}
