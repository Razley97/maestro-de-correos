import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { _365ApiService } from '../../../infraestructure/external-services/365-api/365-api.service';
import { TheftService } from '../theft/theft.service';
import { Vehicle365 } from './interface/vehicle.interface';

@Injectable()
export class VehicleApiService {
  constructor(
    private readonly logger: LoggerService,
    private readonly _365apiService: _365ApiService,
    private readonly theftService: TheftService,
  ) {}

  async findByDeviceId(deviceId: string) {
    try {
      const foundVehicle = await this._365apiService.getVehicleByDeviceId(
        deviceId,
      );

      if (!foundVehicle)
        throw new NotFoundException(
          `The vehicle with a device id ${deviceId} doesnt exists`,
        );

      let foundLastTheft = null;
      try {
        foundLastTheft = await this.theftService.findLastByPatent(deviceId);
      } catch (error) {
        this.logger.customError('VehicleApiService.findByDeviceId', {
          error: error.message,
        });
      }

      return {
        ...this.mapResult(foundVehicle),
        foundLastTheft,
      };
    } catch (error) {
      this.logger.customError('VehicleApiService.findByDeviceId', {
        error,
      });
      if (error instanceof HttpException) throw error;
    }
  }

  private mapResult({
    Patente_V,
    Marca_V,
    Modelo_V,
    Año_V,
  }: // RUT_Cliente,
  // Nombre_Cliente,
  // Nombre_Supervisor,
  // Email_Supervisor,
  // Email_Cliente_SMS,
  // Numero_Motor,
  // Numero_VIN,
  Vehicle365) {
    return {
      deviceId: Patente_V,
      brand: Marca_V,
      model: Modelo_V,
      year: Año_V,
      // customerIdentityNumber: RUT_Cliente,
      // customerName: Nombre_Cliente,
      // customerEmail: Email_Cliente_SMS,
      // contractSupervisor: Nombre_Supervisor,
      // contractSupervisorEmail: Email_Supervisor,
      // chasisNumber: Numero_VIN,
      // engineNumber: Numero_Motor,
    };
  }
}
