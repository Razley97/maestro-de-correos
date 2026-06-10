import { ServiceOrder } from 'src/domain/service-order/service-order.entity';
import { Theft } from 'src/domain/theft-notification/theft-notification.entity';
import { User } from 'src/domain/user/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Declarant } from '../../declarant.entity';
import { Document } from '../../document/document.entity';
import { Driver } from '../../driver.entity';
import { GeneralManagement } from '../../generalManagement.entity';
import { Address } from '../../location/address.entity';
import { PoliceReport } from '../../police-report.entity';
import { Signage } from '../../signage.entity';
import { ThirdPartyInvolved } from '../../third-party-involved/entities/third-party-involved.entity';
import { TotalLossAnalysis } from '../../totalLossAnalysis.entity';
import { Vehicle } from '../../vehicle.entity';
import { ClaimCause } from './claim-cause.entity';
import { ClaimStatus } from './claim-status.entity';

@Entity({ name: 'claims', schema: 'claim_declaration' })
export class Claim {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 8,
    unique: true,
    nullable: true,
  })
  shortId: string;

  @Column({
    type: 'date',
    nullable: true,
  })
  claimDate: Date;

  @Column({
    type: 'time',
    nullable: true,
  })
  claimTime: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
    default: null,
  })
  lastDocumentDate: Date;

  @Column({
    type: 'boolean',
    default: false,
    nullable: true,
  })
  hasAPoliceReport: boolean;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  vehicleDamageComponents: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  additionalNotes: string;

  @OneToOne(() => Address, { nullable: true, cascade: true })
  @JoinColumn()
  address: Address;

  @OneToOne(() => ClaimStatus, (status) => status.claim, {
    nullable: true,
    cascade: true,
  })
  claimStatus: ClaimStatus;

  @ManyToMany(() => Signage, { nullable: true, cascade: true })
  @JoinTable({ name: 'claims_signages' })
  signages: Signage[];

  @ManyToOne(() => ClaimCause, (cause) => cause.claims, {
    nullable: true,
    cascade: true,
  })
  claimCause: ClaimCause;

  @ManyToOne(() => Declarant, (declarant) => declarant.claims, {
    nullable: true,
    cascade: true,
  })
  declarant: Declarant;

  @ManyToOne(() => Driver, (driver) => driver.claims, {
    nullable: true,
    cascade: true,
  })
  driver: Driver;

  @ManyToOne(() => PoliceReport, (report) => report.claims, {
    nullable: true,
    cascade: true,
  })
  policeReport: PoliceReport;

  @OneToMany(() => Document, (document) => document.claim, {
    nullable: true,
    cascade: true,
  })
  documents: Document[];

  @OneToOne(() => ThirdPartyInvolved, { nullable: true, cascade: true })
  @JoinColumn()
  thirdPartyInvolved: ThirdPartyInvolved;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.claims, {
    nullable: true,
    cascade: true,
  })
  vehicle: Vehicle;

  @ManyToOne(() => ServiceOrder, (so) => so.claims, { cascade: true })
  serviceOrder: ServiceOrder;

  @ManyToOne(() => TotalLossAnalysis, (lossAnalysis) => lossAnalysis.claims, {
    cascade: true,
  })
  totalLossAnalysis: TotalLossAnalysis;

  @ManyToOne(() => GeneralManagement, (management) => management.claims, {
    cascade: true,
  })
  generalManagement: GeneralManagement;

  @CreateDateColumn({
    default: () => 'CURRENT_TIMESTAMP(6)',
    type: 'timestamp',
  })
  createdAt: Date;

  @UpdateDateColumn({
    default: () => 'CURRENT_TIMESTAMP(6)',
    type: 'timestamp',
    select: false,
  })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.claims, {
    nullable: true,
    cascade: true,
  })
  user: User;

  @OneToOne(() => Theft, (theft) => theft.claim, {
    nullable: true,
    cascade: true,
  })
  @JoinColumn()
  theft: Theft;
}
