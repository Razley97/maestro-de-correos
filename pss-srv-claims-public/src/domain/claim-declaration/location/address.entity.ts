import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, ManyToOne } from 'typeorm';
import { Commune } from './commune.entity';

@Entity({ name: 'addresses', schema: 'claim_declaration' })
export class Address extends BaseEntity {
  @Column({
    type: 'varchar',
  })
  streetAndNumber: string;

  @Column({
    type: 'varchar',
  })
  city: string;

  // @Column({
  //   type: 'text',
  // })
  // addressReferences: string;

  @ManyToOne(() => Commune, (commune) => commune.addresses)
  commune: Commune;
}
