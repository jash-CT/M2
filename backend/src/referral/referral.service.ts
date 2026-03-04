import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Referral, ReferralStatus } from './entities/referral.entity';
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
    const ref = await this.findOne(id);
    Object.assign(ref, dto);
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
