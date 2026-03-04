import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../patient/entities/patient.entity';
import { Appointment, AppointmentStatus } from '../scheduling/entities/appointment.entity';
import { Referral, ReferralStatus } from '../referral/entities/referral.entity';
import { Claim, ClaimStatus } from '../billing/entities/claim.entity';

export interface DashboardMetrics {
  patients: { total: number; intakePending: number; active: number };
  appointments: { total: number; upcoming: number; completedToday: number };
  referrals: { total: number; pending: number; completed: number };
  billing: { claimsSubmitted: number; claimsPaid: number; totalRevenue: number };
}

@Injectable()
export class ClinicalReportingService {
  constructor(
    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
    @InjectRepository(Appointment)
    private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Referral)
    private referralRepo: Repository<Referral>,
    @InjectRepository(Claim)
    private claimRepo: Repository<Claim>,
  ) {}

  async getDashboardMetrics(startDate?: string, endDate?: string): Promise<DashboardMetrics> {
    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const end = endDate ? new Date(endDate) : new Date();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [patientCount, intakePending, activePatients] = await Promise.all([
      this.patientRepo.count(),
      this.patientRepo.count({ where: { status: 'intake' } }),
      this.patientRepo.count({ where: { status: 'active' } }),
    ]);

    const [appointmentTotal, upcomingAppointments, completedToday] = await Promise.all([
      this.appointmentRepo
        .createQueryBuilder('a')
        .where('a.startAt >= :start', { start })
        .andWhere('a.startAt <= :end', { end })
        .getCount(),
      this.appointmentRepo.count({
        where: { status: AppointmentStatus.SCHEDULED },
      }),
      this.appointmentRepo
        .createQueryBuilder('a')
        .where('a.startAt >= :start', { start: startOfToday })
        .andWhere('a.startAt <= :end', { end: endOfToday })
        .andWhere('a.status = :status', { status: AppointmentStatus.COMPLETED })
        .getCount(),
    ]);

    const [referralTotal, referralPending, referralCompleted] = await Promise.all([
      this.referralRepo
        .createQueryBuilder('r')
        .where('r.createdAt >= :start', { start })
        .andWhere('r.createdAt <= :end', { end })
        .getCount(),
      this.referralRepo.count({ where: { status: ReferralStatus.PENDING } }),
      this.referralRepo.count({ where: { status: ReferralStatus.COMPLETED } }),
    ]);

    const claimsSubmitted = await this.claimRepo
      .createQueryBuilder('c')
      .where('c.createdAt >= :start', { start })
      .andWhere('c.createdAt <= :end', { end })
      .andWhere('c.status IN (:...statuses)', {
        statuses: [ClaimStatus.SUBMITTED, ClaimStatus.IN_REVIEW, ClaimStatus.PAID],
      })
      .getCount();

    const paidResult = await this.claimRepo
      .createQueryBuilder('c')
      .select('SUM(c.paidAmount)', 'total')
      .where('c.status = :status', { status: ClaimStatus.PAID })
      .andWhere('c.paidAt >= :start', { start })
      .andWhere('c.paidAt <= :end', { end })
      .getRawOne();

    const claimsPaid = await this.claimRepo.count({
      where: { status: ClaimStatus.PAID },
    });

    return {
      patients: { total: patientCount, intakePending, active: activePatients },
      appointments: { total: appointmentTotal, upcoming: upcomingAppointments, completedToday },
      referrals: { total: referralTotal, pending: referralPending, completed: referralCompleted },
      billing: {
        claimsSubmitted,
        claimsPaid,
        totalRevenue: parseFloat(paidResult?.total ?? '0') || 0,
      },
    };
  }

  async getPatientCensus() {
    return this.patientRepo
      .createQueryBuilder('p')
      .select('p.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('p.status')
      .getRawMany();
  }

  async getReferralSummaryByStatus() {
    return this.referralRepo
      .createQueryBuilder('r')
      .select('r.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('r.status')
      .getRawMany();
  }

  async getClaimsByStatus() {
    return this.claimRepo
      .createQueryBuilder('c')
      .select('c.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('COALESCE(SUM(c.amount), 0)', 'totalAmount')
      .groupBy('c.status')
      .getRawMany();
  }
}
