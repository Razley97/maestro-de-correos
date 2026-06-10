import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { Address } from './address.entity';
import { Region } from './region.entity';

@Entity({ name: 'communes', schema: 'claim_declaration' })
export class Commune extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  communeName: string;

  @OneToMany(() => Address, (address) => address.commune, { nullable: true })
  addresses: Address[];

  @ManyToOne(() => Region, (region) => region.communes, { nullable: true })
  region: Region;
}
