import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Commune } from './commune.entity';

@Entity({ name: 'regions', schema: 'claim_declaration' })
export class Region extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  regionName: string;

  @OneToMany(() => Commune, (commune) => commune.region)
  communes: Commune[];
}
