import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { DamageTypeEnum } from '../enum/damage-type.enum';
import { ThirdPartyInvolved } from './third-party-involved.entity';
import { ThirdPartyPersonOrPropertyInformation } from './third-party-person-or-property-information.entity';
import { ThirdPartyVehicleInformation } from './third-party-vehicle-information.entity';

@Entity({
  name: 'third_party_involved_information',
  schema: 'claim_declaration',
})
@Unique(['id'])
export class ThirdPartyInvolvedInformation extends BaseEntity {
  @Column({
    type: 'enum',
    enum: DamageTypeEnum,
    nullable: true,
  })
  damageType: DamageTypeEnum;

  @Column({ type: 'varchar' })
  thirdPartyInvolvedId: string;

  @Column({ type: 'varchar', nullable: true })
  thirdPartyVehicleInformationId: string;

  @Column({ type: 'varchar', nullable: true })
  thirdPartyPersonOrPropertyInformationId: string;

  @JoinColumn()
  @ManyToOne(
    () => ThirdPartyVehicleInformation,
    (thirdPartyVehicleInformation) =>
      thirdPartyVehicleInformation.thirdPartyInvolvedInformation,
    { cascade: true },
  )
  thirdPartyVehicleInformation?: ThirdPartyVehicleInformation;

  @JoinColumn()
  @ManyToOne(
    () => ThirdPartyPersonOrPropertyInformation,
    (thirdPartyPersonOrPropertyInformation) =>
      thirdPartyPersonOrPropertyInformation.thirdPartyInvolvedInformation,
    { cascade: true },
  )
  thirdPartyPersonOrPropertyInformation?: ThirdPartyPersonOrPropertyInformation;

  @JoinColumn()
  @ManyToOne(
    () => ThirdPartyInvolved,
    (thirdPartyInvolved) => thirdPartyInvolved.thirdPartyInvolvedInformation,
    { eager: true },
  )
  thirdPartyInvolved?: ThirdPartyInvolved;
}
