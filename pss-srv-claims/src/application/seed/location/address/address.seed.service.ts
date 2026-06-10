import { Injectable } from '@nestjs/common';
import { CommuneService } from 'src/application/legacy-claim-declaration/commune/commune.service';
import { AddressService } from 'src/application/location/address.service';
import { addressesData } from './address.data';

@Injectable()
export class AddressSeedService {
  constructor(
    private readonly addressService: AddressService,
    private readonly communeService: CommuneService,
  ) {}

  async insert() {
    const insertPromises = [];
    const { communes } = await this.communeService.findAll();
    addressesData.forEach((address, index) =>
      insertPromises.push(
        this.addressService.create({
          ...address,
          communeId: communes[index].id,
        }),
      ),
    );

    await Promise.all(insertPromises);
  }

  async deleteTables() {
    await this.addressService.deleteAll();
  }
}
