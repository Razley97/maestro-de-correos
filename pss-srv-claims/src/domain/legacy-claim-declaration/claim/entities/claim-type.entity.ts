import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { ClaimCause } from './claim-cause.entity';

@Entity({ name: 'claim_types', schema: 'claim_declaration' })
export class ClaimType extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  code: string;

  @OneToMany(() => ClaimCause, (cause) => cause.claimType)
  claimCauses: ClaimCause[];
}
