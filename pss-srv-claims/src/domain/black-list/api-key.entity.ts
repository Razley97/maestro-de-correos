import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity } from 'typeorm';

@Entity({ name: 'api_keys', schema: 'black_list' })
export class ApiKey extends BaseEntity {
  @Column({
    type: 'varchar',
    unique: true,
  })
  apiKey: string;
}
