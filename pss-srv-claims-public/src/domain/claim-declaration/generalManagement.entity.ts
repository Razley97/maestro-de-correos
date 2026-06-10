import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'general_management', schema: 'claim_declaration' })
export class GeneralManagement extends BaseEntity {
  @Column({
    type: 'timestamp', 
    nullable: true,
    default: null,
  })
  mailSendingDate1: Date;

  @OneToMany(() => Claim, (claim) => claim.generalManagement)
  claims: Claim[];
}
