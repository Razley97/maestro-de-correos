import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { Driver } from './driver.entity';

@Entity({ name: 'license_classes', schema: 'claim_declaration' })
@Unique(['id'])
export class LicenseClass extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  @OneToMany(() => Driver, (driver) => driver.licenseClass)
  drivers: Driver[];
}
