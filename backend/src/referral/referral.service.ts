import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { Referral, ReferralStatus } from './entities/referral.entity';
enum ReferralStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

const STATE_TRANSITIONS: Record<ReferralStatus, ReferralStatus[]> = {
  [ReferralStatus.DRAFT]: [ReferralStatus.PENDING, ReferralStatus.CANCELLED],
  [ReferralStatus.PENDING]: [ReferralStatus.ACCEPTED, ReferralStatus.CANCELLED],
  [ReferralStatus.ACCEPTED]: [ReferralStatus.IN_PROGRESS, ReferralStatus.CANCELLED],
  [ReferralStatus.IN_PROGRESS]: [ReferralStatus.COMPLETED, ReferralStatus.CANCELLED],
  [ReferralStatus.COMPLETED]: [], // terminal state
  [ReferralStatus.CANCELLED]: [] // terminal state
};

const TERMINAL_STATES = [ReferralStatus.COMPLETED, ReferralStatus.CANCELLED];

import { CreateReferralDto } from './dto/create-referral.dto';
import { UpdateReferralDto } from './dto/update-referral.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ReferralService {
  constructor(
    @InjectRepository(Referral)
    private repo: Repository<Referral>,
    private audit: AuditService,
  ) {}

  async create(dto: CreateReferralDto, userId: string, ip: string, userAgent?: string) {
    const ref = this.repo.create(dto);
    const saved = await this.repo.save(ref);
    await this.audit.log({
      userId,
      action: 'referral.create',
      resource: 'referral',
      resourceId: saved.id,
      metadata: { patientId: dto.patientId },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async findAll(patientId?: string, status?: ReferralStatus) {
    const qb = this.repo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.patient', 'patient')
      .orderBy('r.createdAt', 'DESC');
    if (patientId) qb.andWhere('r.patientId = :patientId', { patientId });
    if (status) qb.andWhere('r.status = :status', { status });
    return qb.getMany();
  }

  async findOne(id: string) {
    const r = await this.repo.findOne({ where: { id }, relations: ['patient'] });
    if (!r) throw new NotFoundException('Referral not found');
    return r;
  }

  async update(id: string, dto: UpdateReferralDto, userId: string, ip: string, userAgent?: string) {
  private validateStateTransition(currentStatus: string, newStatus: string): void {
    if (currentStatus === newStatus) {
      return; // no op, allow idempotent updates
    }

    const current = currentStatus as ReferralStatus;
    const next = newStatus as ReferralStatus;

    // Check if current state is terminal
    if (TERMINAL_STATES.includes(current)) {
      throw new BadRequestException(
        `Cannot transition from terminal state '${current}' to '${next}'`
      );
    }

    // Check if transition is allowed
    const allowedTransitions = STATE_TRANSITIONS[current] || [];
    if (!allowedTransitions.includes(next)) {
      throw new BadRequestException(
        `Invalid state transition: '${current}' -> '${next}'. Allowed transitions: ${allowedTransitions.join(', ')}`
      );
    }
  }

    const ref = await this.findOne(id);
    Object.assign(ref, dto);

    // Validate state transition if status is being changed
    if (dto.status && dto.status !== ref.status) {
      this.validateStateTransition(ref.status, dto.status);
    }

    const saved = await this.repo.save(ref);
    await this.audit.log({
      userId,
      action: 'referral.update',
      resource: 'referral',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async updateStatus(id: string, status: ReferralStatus, userId: string, ip: string, userAgent?: string) {
    return this.update(id, { status }, userId, ip, userAgent);
  }
}
