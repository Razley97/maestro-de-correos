import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { ThirdPartyInvolvedInformation } from './third-party-involved-information.entity';

@Entity({
  name: 'third_party_persons_or_properties_information',
  schema: 'claim_declaration',
})
@Unique(['id'])
export class ThirdPartyPersonOrPropertyInformation extends BaseEntity {
  @Column({ type: 'varchar', length: 500 })
  damageDescription: string;

  @Column({ type: 'varchar', length: 500 })
  damageDetail: string;

  @Column({ type: 'varchar', length: 120 })
  contactName: string;

  @Column('varchar', { length: 20 })
  phoneContact: string;

  @Column({ type: 'varchar', length: 200 })
  additionalNotes: string;

  @OneToMany(
    () => ThirdPartyInvolvedInformation,
    (thirdPartyInvolvedInformation) =>
      thirdPartyInvolvedInformation.thirdPartyVehicleInformation,
  )
  thirdPartyInvolvedInformation: ThirdPartyInvolvedInformation[];
}
