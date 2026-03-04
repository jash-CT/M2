import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Referral } from '../../referral/entities/referral.entity';
import { Appointment } from '../../scheduling/entities/appointment.entity';
import { InsuranceEligibility } from '../../billing/entities/insurance-eligibility.entity';
import { Claim } from '../../billing/entities/claim.entity';

@Entity('patients')
export class Patient extends BaseEntity {
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column()
  gender: string;

  @Column({ unique: true })
  mrn: string;

  @Column({ nullable: true })
  ssnLast4: string | null;

  @Column()
  email: string;

  @Column()
  phone: string;

  @Column({ type: 'text', nullable: true })
  addressLine1: string | null;

  @Column({ nullable: true })
  addressLine2: string | null;

  @Column({ nullable: true })
  city: string | null;

  @Column({ nullable: true })
  state: string | null;

  @Column({ nullable: true })
  zip: string | null;

  @Column({ default: 'intake' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  intakeFormData: Record<string, unknown> | null;

  @Column({ type: 'timestamp', nullable: true })
  intakeCompletedAt: Date | null;

  @OneToMany(() => Referral, (r) => r.patient)
  referrals: Referral[];

  @OneToMany(() => Appointment, (a) => a.patient)
  appointments: Appointment[];

  @OneToMany(() => InsuranceEligibility, (e) => e.patient)
  eligibilityChecks: InsuranceEligibility[];

  @OneToMany(() => Claim, (c) => c.patient)
  claims: Claim[];
}
