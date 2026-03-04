import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Patient } from '../../patient/entities/patient.entity';

@Entity('insurance_eligibility')
export class InsuranceEligibility extends BaseEntity {
  @Column()
  patientId: string;

  @ManyToOne(() => Patient, (p) => p.eligibilityChecks, { onDelete: 'CASCADE' })
  @JoinColumn()
  patient: Patient;

  @Column()
  payerName: string;

  @Column({ nullable: true })
  memberId: string | null;

  @Column({ nullable: true })
  groupNumber: string | null;

  @Column({ default: 'active' })
  eligibilityStatus: string;

  @Column({ type: 'date', nullable: true })
  coverageStart: Date | null;

  @Column({ type: 'date', nullable: true })
  coverageEnd: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  benefits: Record<string, unknown> | null;

  @Column({ type: 'timestamp' })
  checkedAt: Date;
}
