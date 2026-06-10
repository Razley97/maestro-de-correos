import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { Claim } from '../legacy-claim-declaration/claim/entities/claim.entity';

@Entity({
  name: 'users',
})
@Unique(['email'])
export class User extends BaseEntity {
  @Column({ type: 'varchar' })
  fullname: string;

  @Column({ type: 'varchar' })
  rut: string;

  @Column({ type: 'varchar' })
  email: string;

  @OneToMany(() => Claim, (claim) => claim.user)
  claims: Claim[];
}
