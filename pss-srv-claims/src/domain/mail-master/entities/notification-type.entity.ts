import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, ManyToMany } from 'typeorm';
import { MailRecipient } from './mail-recipient.entity';

@Entity({ name: 'notification_types', schema: 'mail_master' })
export class NotificationType extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 200,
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

  @ManyToMany(() => MailRecipient, (recipient) => recipient.notificationTypes)
  recipients: MailRecipient[];
}
