import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { Claim } from './claim/entities/claim.entity';
import { JudicialCourt } from './judicial-court.entity';

@Entity({ name: 'police_reports', schema: 'claim_declaration' })
export class PoliceReport extends BaseEntity {
  @Column({
    type: 'text',
    nullable: true,
  })
  policeStationReference: string;

  @Column({
    type: 'date',
    nullable: true,
  })
  declarationDate: Date;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  policeReportNumber: string;

  @Column({
    type: 'bool',
    default: false,
  })
  hasACourtDate: boolean;

  @Column({
    type: 'bool',
    default: false,
    nullable: true,
  })
  hasARetainedLicense: boolean;

  @Column({
    type: 'date',
    nullable: true,
  })
  reportDate: Date;

  @Column({
    type: 'bool',
    nullable: true,
  })
  alcoholTestConducted: boolean;

  @Column({
    type: 'bool',
    nullable: true,
  })
  InjuriesOcurred: boolean;

  @OneToMany(() => Claim, (claim) => claim.policeReport)
  claims: Claim[];

  @ManyToOne(() => JudicialCourt, (court) => court.policeReports, {
    nullable: true,
    cascade: true,
  })
  judicialCourt: JudicialCourt;
}
