import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Patient } from '../../patient/entities/patient.entity';

export enum ReferralStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ReferralPriority {
  ROUTINE = 'routine',
  URGENT = 'urgent',
  STAT = 'stat',
}

@Entity('referrals')
export class Referral extends BaseEntity {
  @Column()
  patientId: string;

  @ManyToOne(() => Patient, (p) => p.referrals, { onDelete: 'CASCADE' })
  @JoinColumn()
  patient: Patient;

  @Column()
  referringProviderId: string;

  @Column()
  referredToProviderId: string;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ type: 'text', nullable: true })
  clinicalSummary: string | null;

  @Column({ type: 'enum', enum: ReferralStatus, default: ReferralStatus.PENDING })
  status: ReferralStatus;

  @Column({ type: 'enum', enum: ReferralPriority, default: ReferralPriority.ROUTINE })
  priority: ReferralPriority;

  @Column({ type: 'date', nullable: true })
  dueDate: Date | null;

  @Column({ nullable: true })
  externalReferralId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  ehrPayload: Record<string, unknown> | null;
}
