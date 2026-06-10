import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity } from 'typeorm';

@Entity({ name: 'signages', schema: 'claim_declaration' })
export class Signage extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  name: string;
}
