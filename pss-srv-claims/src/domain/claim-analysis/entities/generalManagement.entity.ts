import { ClaimCategoryEnum } from 'src/application/claim-analysis/manage/enums/claim-category.enum';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'general_management', schema: 'claim_declaration' })
export class GeneralManagement extends BaseEntity {
  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  createLegalCase: boolean;

  @Column({
    type: 'enum',
    enum: ClaimCategoryEnum,
    nullable: true,
  })
  claimCategory: ClaimCategoryEnum;

  @Column({
    type: 'timestamp',
    nullable: true,
    default: null,
  })
  mailSendingDate1: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
    default: null,
  })
  mailSendingDate2: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
    default: null,
  })
  mailSendingDate3: Date;

  @Column({
    type: 'date',
    nullable: true,
    default: null,
  })
  monitoringClientMailDate1: Date;

  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  isReceivedExceptionally: boolean;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  receivedExceptionallyNote: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  racReservationNumber: string;

  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  authorizedDriver: boolean;

  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  rescuedVehicle: boolean;

  @Column({
    type: 'date',
    nullable: true,
  })
  rescuedVehicleDate: Date;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  rescuedVehicleLocation: string;

  @OneToMany(() => Claim, (claim) => claim.generalManagement)
  claims: Claim[];
}
