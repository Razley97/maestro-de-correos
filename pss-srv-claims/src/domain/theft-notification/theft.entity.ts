import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToOne } from 'typeorm';
import { Claim } from '../legacy-claim-declaration/claim/entities/claim.entity';

@Entity({ name: 'theft', schema: 'theft_notification' })
export class Theft extends BaseEntity {
  @Column({ type: 'varchar', length: 20, nullable: true })
  shortId: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  fullName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phoneNumber: string;

  @Column({
    type: 'text',
    array: true,
    nullable: true,
  })
  emails: string[];

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  observations: string;

  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  hasGps: boolean;

  @Column({
    type: 'varchar',
    length: 8,
    nullable: true,
  })
  deviceId: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  customerIdentityNumber: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 200,
  })
  customerName: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 200,
  })
  contractSupervisor: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  contractSupervisorEmail: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  customerEmail: string;

  @OneToOne(() => Claim, (claim) => claim.theft, {
    nullable: true,
  })
  claim: Claim;

  @Column({
    type: 'boolean',
    nullable: true,
    default: false,
  })
  isDeleted: boolean;

  @Column({
    type: 'boolean',
    nullable: true,
    default: true,
  })
  isActive: boolean;
}
