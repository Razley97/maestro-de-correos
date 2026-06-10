import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity } from 'typeorm';
import { TransactionStates } from './enum/transaction-states.enum';

@Entity({ name: 'transactions', schema: 'mailer_backup' })
export class Transaction extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  to: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  from: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  bcc: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  subject: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  projectCode: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  template: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  context: string;

  @Column({
    enum: TransactionStates,
    default: null,
    nullable: true,
  })
  state: TransactionStates;

  @Column({ type: 'int', default: 0 })
  attempts: number;
}
