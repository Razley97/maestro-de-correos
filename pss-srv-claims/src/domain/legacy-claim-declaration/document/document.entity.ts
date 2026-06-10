import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Claim } from '../claim/entities/claim.entity';
import { DocumentType } from './document-type.entity';

@Entity({ name: 'documents', schema: 'claim_declaration' })
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  filename: string;//

  @Column({
    type: 'varchar',
    nullable: true,
  })
  description: string;//

  @Column({
    type: 'boolean',
    default: false,
  })
  state: boolean;//

  @Column({
    type: 'boolean',
    nullable: true,
    default: true,
  })
  required: boolean;

  @ManyToOne(() => DocumentType, (type) => type.documents)
  documentType: DocumentType;

  @ManyToOne(() => Claim, (claim) => claim.documents)
  claim: Claim;

  @CreateDateColumn({ default: () => 'CURRENT_TIMESTAMP(6)' })
  createdAt: Date;

  @UpdateDateColumn({ default: () => 'CURRENT_TIMESTAMP(6)' })
  updatedAt: Date;
}
