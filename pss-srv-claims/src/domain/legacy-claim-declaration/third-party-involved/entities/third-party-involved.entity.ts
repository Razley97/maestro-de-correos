import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { ThirdPartyInvolvedInformation } from './third-party-involved-information.entity';

@Entity({
  name: 'third_party_involved',
  schema: 'claim_declaration',
})
@Unique(['id'])
export class ThirdPartyInvolved extends BaseEntity {
  @Column({ type: 'boolean' })
  propertyInvolved: boolean;

  @Column({ type: 'boolean', nullable: true })
  peopleInjured: boolean;

  @Column({ type: 'boolean', nullable: true })
  thirdPartyInformationAvailable: boolean;

  @OneToMany(
    () => ThirdPartyInvolvedInformation,
    (thirdPartyInvolvedInformation) =>
      thirdPartyInvolvedInformation.thirdPartyInvolved,
    { cascade: true },
  )
  thirdPartyInvolvedInformation?: ThirdPartyInvolvedInformation[];
}
