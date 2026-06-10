import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Claim } from './claim/entities/claim.entity';

@Entity({ name: 'vehicles', schema: 'claim_declaration' })
export class Vehicle extends BaseEntity {
  @Column({ type: 'varchar', length: 6 })
  deviceId: string;

  @Column({ type: 'varchar', length: 4, nullable: true })
  year: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  model: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  brand: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  chasisNumber?: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  engineNumber?: string;

  @Column({ type: 'boolean', default: 'true', nullable: true })
  isActive: boolean;

  @OneToMany(() => Claim, (claim) => claim.vehicle)
  claims: Claim[];
}
