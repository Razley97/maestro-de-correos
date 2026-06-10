import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { ThirdPartyInvolvedInformation } from './third-party-involved-information.entity';

@Entity({
  name: 'third_party_vehicles_information',
  schema: 'claim_declaration',
})
@Unique(['id'])
export class ThirdPartyVehicleInformation extends BaseEntity {
  @Column({ type: 'varchar', length: 500, nullable: true })
  damageDescription: string;

  @Column({ type: 'varchar', length: 6, nullable: true })
  vehiclePlate: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  identityNumber: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  thirdPartyFullName: string;

  @Column('varchar', { length: 20, nullable: true })
  phoneNumber: string;

  @Column('varchar', { length: 254, nullable: true })
  email: string;

  @Column({ type: 'boolean', nullable: true })
  hasInsurance: boolean;

  @Column({ type: 'boolean', nullable: true })
  alcoholTestConducted: boolean;

  @OneToMany(
    () => ThirdPartyInvolvedInformation,
    (thirdPartyInvolvedInformation) =>
      thirdPartyInvolvedInformation.thirdPartyVehicleInformation,
    { eager: true },
  )
  thirdPartyInvolvedInformation: ThirdPartyInvolvedInformation[];
}
