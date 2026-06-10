import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { IdentifierType } from 'src/infraestructure/common/enums/identifier-type.enum';
import { Column, Entity, OneToMany } from 'typeorm';
import { Claim } from './claim/entities/claim.entity';

@Entity({ name: 'declarants', schema: 'claim_declaration' })
export class Declarant extends BaseEntity {
  @Column({
    type: 'enum',
    enum: IdentifierType,
    nullable: true,
    default: IdentifierType.RUT,
  })
  identifierType: IdentifierType;

  @Column({
    type: 'varchar',
  })
  customerName: string;

  @Column({
    type: 'enum',
    enum: IdentifierType,
    nullable: true,
  })
  customerIdentifierType: IdentifierType;

  @Column({
    type: 'varchar',
  })
  customerIdentityNumber: string;

  @Column({
    type: 'varchar',
  })
  declarantIdentityNumber: string;

  @Column({
    type: 'varchar',
  })
  declarantFullName: string;

  @Column({
    type: 'varchar',
    length: 20,
  })
  phoneNumber: string;

  @Column({
    type: 'text',
    array: true,
  })
  emails: string[];

  @OneToMany(() => Claim, (claim) => claim.declarant)
  claims: Claim[];
}
