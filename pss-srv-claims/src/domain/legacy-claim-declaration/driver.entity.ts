import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { Claim } from './claim/entities/claim.entity';
import { LicenseClass } from './license-class.entity';
import { LicenseType } from './license-type.entity';

@Entity({ name: 'drivers', schema: 'claim_declaration' })
@Unique(['id'])
export class Driver extends BaseEntity {
  @Column({
    type: 'enum',
    enum: IdentifierType,
    nullable: true,
  })
  identifierType: IdentifierType;

  @Column({ type: 'varchar', length: 20, nullable: true })
  identityNumber: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  fullName: string;

  @Column('varchar', { length: 20, nullable: true })
  phoneNumber: string;

  @Column('text', {
    array: true,
    nullable: true,
  })
  emails: string[];

  @Column({ type: 'boolean', nullable: true })
  isConsideredGuilty: boolean;

  @JoinColumn()
  @ManyToOne(() => LicenseType, (licenseType) => licenseType.drivers)
  licenseType: LicenseType;

  @JoinColumn()
  @ManyToOne(() => LicenseClass, (licenseClass) => licenseClass.drivers)
  licenseClass: LicenseClass;

  @Column({ type: 'boolean', nullable: true })
  hasValidLicense: boolean;

  @Column({ type: 'date', nullable: true })
  licenseValidityStartDate: Date;

  @Column({ type: 'date', nullable: true })
  licenseValidityEndDate: Date;

  @OneToMany(() => Claim, (claim) => claim.driver)
  claims: Claim[];
}
