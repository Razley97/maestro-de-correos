import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'service_orders', schema: 'claim_declaration' })
export class ServiceOrder extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contractSupervisorEmail: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contractSupervisor: string;

  @OneToMany(() => Claim, (claim) => claim.serviceOrder)
  claims: Claim[];
}
