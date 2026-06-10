import { BaseEntity } from 'src/infraestructure/common/base.entity';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
} from 'typeorm';
import { NotificationType } from './notification-type.entity';
import { RecipientType } from './recipient-type.entity';

@Entity({ name: 'mail_recipients', schema: 'mail_master' })
export class MailRecipient extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 200,
  })
  fullName: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  phoneNumber: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  isActive: boolean;

  @Column({
    type: 'boolean',
    default: false,
  })
  isDeleted: boolean;

  @ManyToOne(() => RecipientType, (type) => type.recipients, {
    nullable: false,
  })
  @JoinColumn({ name: 'recipient_type_id' })
  recipientType: RecipientType;

  @ManyToMany(() => NotificationType, (nt) => nt.recipients)
  @JoinTable({
    name: 'mail_recipient_notification_types',
    schema: 'mail_master',
    joinColumn: { name: 'mail_recipient_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'notification_type_id', referencedColumnName: 'id' },
  })
  notificationTypes: NotificationType[];
}
