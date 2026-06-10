import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { Vehicle365 } from 'src/application/legacy-claim-declaration/vehicle/interface/vehicle.interface';
import { _365ApiService } from 'src/infraestructure/external-services/365-api/365-api.service';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { FindVehicleDto } from '../dto/find-vehicle.to';

@Injectable()
export class FindVehicleByPlateService {
  constructor(
    private readonly logger: LoggerService,
    private readonly _365apiService: _365ApiService,
  ) {}

  async findByDeviceId({ deviceId }: FindVehicleDto) {
    try {
      const foundVehicle = await this._365apiService.getVehicleByDeviceId(
        deviceId,
      );

      if (!foundVehicle)
        throw new NotFoundException(
          `The vehicle with a device id ${deviceId} doesnt exists`,
        );

      return this.mapResult(foundVehicle);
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
    RUT_Cliente,
  }: Vehicle365) {
    return {
      deviceId: Patente_V,
      brand: Marca_V,
      model: Modelo_V,
      year: Año_V,
      customerIdentityNumber: RUT_Cliente,
    };
  }
}
