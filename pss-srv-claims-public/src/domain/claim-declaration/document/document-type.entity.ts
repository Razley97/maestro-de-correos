import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Document } from './document.entity';

@Entity({ name: 'document_types', schema: 'claim_declaration' })
export class DocumentType extends BaseEntity {
  @Column({
    type: 'varchar',
  })
  name: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  code: string;

  @OneToMany(() => Document, (document) => document.documentType)
  documents: Document[];
}
