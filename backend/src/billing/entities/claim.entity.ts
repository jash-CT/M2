import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Patient } from '../../patient/entities/patient.entity';

export enum ClaimStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  IN_REVIEW = 'in_review',
  PAID = 'paid',
  DENIED = 'denied',
  APPEAL = 'appeal',
}

@Entity('claims')
export class Claim extends BaseEntity {
  @Column()
  patientId: string;

  @ManyToOne(() => Patient, (p) => p.claims, { onDelete: 'CASCADE' })
  @JoinColumn()
  patient: Patient;

  @Column()
  providerId: string;

  @Column({ type: 'date' })
  dateOfService: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: string;

  @Column({ type: 'enum', enum: ClaimStatus, default: ClaimStatus.DRAFT })
  status: ClaimStatus;

  @Column({ nullable: true })
  cptCode: string | null;

  @Column({ nullable: true })
  diagnosisCode: string | null;

  @Column({ nullable: true })
  externalClaimId: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  paidAmount: string | null;

  @Column({ type: 'date', nullable: true })
  paidAt: Date | null;
}
