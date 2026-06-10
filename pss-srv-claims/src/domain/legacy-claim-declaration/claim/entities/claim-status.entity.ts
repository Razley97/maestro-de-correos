import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { ClaimStatusEnum } from '../enums/claim-status.enum';
import { Claim } from './claim.entity';

@Entity({ name: 'claim_status', schema: 'claim_declaration' })
export class ClaimStatus extends BaseEntity {
  @Column({
    type: 'enum',
    enum: ClaimStatusEnum,
    default: ClaimStatusEnum.JOINED,
  })
  name: ClaimStatusEnum;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  rejectionReason?: string;

  @OneToOne(() => Claim)
  @JoinColumn()
  claim: Claim;
}
