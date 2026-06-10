import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { ClaimType } from './claim-type.entity';
import { Claim } from './claim.entity';

@Entity({ name: 'claim_causes', schema: 'claim_declaration' })
export class ClaimCause extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  name: string;

  @ManyToOne(() => ClaimType, (type) => type.claimCauses, {
    eager: true,
    cascade: true,
  })
  claimType: ClaimType;

  @OneToMany(() => Claim, (claim) => claim.claimCause)
  claims: Claim[];
}
