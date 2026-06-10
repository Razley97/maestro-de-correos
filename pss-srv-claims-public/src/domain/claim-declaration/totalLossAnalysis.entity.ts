import { Claim } from 'src/domain/claim-declaration/claim/entities/claim.entity';
import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'total_loss_analysis', schema: 'claim_declaration' })
export class TotalLossAnalysis extends BaseEntity {
  @Column({
    type: 'date',
    nullable: true,
  })
  lossDeclaredDate: Date;

  @Column({
    type: 'boolean',
    default: false,
  })
  reportedTheft: boolean;

  @Column({
    type: 'boolean',
    default: false,
  })
  hasGps: boolean;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  gpsCompany: string;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  gpsStatus: string;

  @Column({
    type: 'boolean',
    default: false,
  })
  lossManage: boolean;

  @Column({
    type: 'boolean',
    default: false,
  })
  hasKeys: boolean;

  @Column({
    type: 'date',
    nullable: true,
  })
  dateKeysReceived: Date;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  receptorKeysName: string;

  @Column({
    type: 'boolean',
    default: false,
  })
  foundVehicle: boolean;

  @Column({
    type: 'date',
    nullable: true,
  })
  foundVehicleDate: Date;

  @Column({
    type: 'boolean',
    default: false,
  })
  foundVehicleReport: boolean;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  foundVehicleReportSentBy: string;

  @OneToMany(() => Claim, (claim) => claim.totalLossAnalysis)
  claims: Claim[];
}
