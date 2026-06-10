import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { MailRecipient } from './mail-recipient.entity';

@Entity({ name: 'recipient_types', schema: 'mail_master' })
export class RecipientType extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 100,
    unique: true,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  description: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive: boolean;

  @OneToMany(() => MailRecipient, (recipient) => recipient.recipientType)
  recipients: MailRecipient[];
}
