import {
    BaseEntity,
    Column,
    CreateDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Claim } from '../../legacy-claim-declaration/claim/entities/claim.entity';

@Entity({ name: 'blogs', schema: 'claim_declaration' })
export class Blog extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  observation: string;

  @Column({
    type: 'varchar',
  })
  username: string;

  @ManyToOne(() => Claim, (claim) => claim.blogs)
  claim: Claim;

  @CreateDateColumn({ default: () => 'CURRENT_TIMESTAMP(6)' })
  createdAt: Date;

  @UpdateDateColumn({ default: () => 'CURRENT_TIMESTAMP(6)' })
  updatedAt: Date;
}
