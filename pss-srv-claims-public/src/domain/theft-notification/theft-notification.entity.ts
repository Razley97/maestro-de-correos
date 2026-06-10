import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { AfterInsert, Column, Entity, OneToOne } from 'typeorm';
import { Claim } from '../claim-declaration/claim/entities/claim.entity';

@Entity({ name: 'theft', schema: 'theft_notification' })
export class Theft extends BaseEntity {
  @Column({ type: 'varchar', length: 8, nullable: true })
  shortId: string;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 20 })
  phoneNumber: string;

  @Column({
    type: 'text',
    array: true,
  })
  emails: string[];

  @Column({
    type: 'varchar',
    length: 500,
  })
  observations: string;

  @Column({
    type: 'boolean',
    default: false,
  })
  hasGps: boolean;

  @Column({
    type: 'varchar',
    length: 8,
  })
  deviceId: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  contractSupervisorEmail: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  customerIdentityNumber: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 100,
  })
  customerName: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 100,
  })
  contractSupervisor: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  customerEmail: string;

  @OneToOne(() => Claim, (claim) => claim.theft, {
    nullable: true,
  })
  claim: Claim;

  @AfterInsert()
  generateShortId() {
    if (this.id) {
      this.shortId = `${this.id.substring(0, 4)}${this.id.slice(
        -4,
      )}`.toLocaleUpperCase();
      this.save();
    }
  }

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
