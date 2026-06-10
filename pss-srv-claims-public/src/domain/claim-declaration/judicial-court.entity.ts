import { BaseEntity } from 'src/infraestructure/common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { PoliceReport } from './police-report.entity';

@Entity({ name: 'judicial_courts', schema: 'claim_declaration' })
export class JudicialCourt extends BaseEntity {
  @Column({
    type: 'varchar',
    nullable: true,
  })
  name: string;

  @Column({
    type: 'date',
    nullable: true,
  })
  citationDate: string;

  @OneToMany(() => PoliceReport, (report) => report.judicialCourt)
  policeReports: PoliceReport[];
}
