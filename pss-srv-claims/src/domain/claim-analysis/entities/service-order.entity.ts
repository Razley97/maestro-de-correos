import { ClaimWarrantyEnum } from 'src/application/claim-analysis/dashboard/enums/claim-analysis.enum';
import {
    OSDescriptionsEnum,
    OSTypesEnum,
} from 'src/application/claim-analysis/service-order/enums/OS365.enum';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity({ name: 'service_orders', schema: 'claim_declaration' })
export class ServiceOrder extends BaseEntity {
  @Column({
    // unique: true,
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  osId: string;

  @Column({
    type: 'varchar',
    enum: OSTypesEnum,
    default: OSTypesEnum.SEG_PENDIE,
    nullable: true,
  })
  osType: OSTypesEnum;

  @Column({
    enum: OSDescriptionsEnum,
    default: OSDescriptionsEnum.SEG_PENDIE,
    nullable: true,
  })
  osTypeDescription: OSDescriptionsEnum;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  policyNumber: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  prime: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  deductible: number;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  osGroup: string;

  @Column({
    type: 'enum',
    enum: ClaimWarrantyEnum,
    nullable: true,
  })
  claimWarranty: ClaimWarrantyEnum;

  @Column({
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  customerRut: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  customerName: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contractSupervisor: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contractSupervisorEmail: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  insuranceCompanyClaimId: string;

  @Column({
    type: 'date',
    nullable: true,
  })
  workshopEntryDate: Date;

  @Column({
    type: 'date',
    nullable: true,
  })
  workshopDepartureDate: Date;

  @Column({
    type: 'int',
    nullable: true,
  })
  daysInWorkshop: number;

  @Column({
    type: 'int',
    nullable: true,
  })
  claimCost: number;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  damageDetails: string;

  @OneToMany(() => Claim, (claim) => claim.serviceOrder)
  claims: Claim[];
}
