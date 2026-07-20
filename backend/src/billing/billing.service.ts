import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim, ClaimStatus } from './entities/claim.entity';
import { InsuranceEligibility } from './entities/insurance-eligibility.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { CheckEligibilityDto } from './dto/check-eligibility.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Claim)
    private claimRepo: Repository<Claim>,
    @InjectRepository(InsuranceEligibility)
    private eligibilityRepo: Repository<InsuranceEligibility>,
    private audit: AuditService,
  ) {}

  async createClaim(dto: CreateClaimDto, userId: string, ip: string, userAgent?: string) {
    const claim = this.claimRepo.create({
      ...dto,
      amount: String(dto.amount),
      dateOfService: new Date(dto.dateOfService),
    });
    const saved = await this.claimRepo.save(claim);
    await this.audit.log({
      userId,
      action: 'claim.create',
      resource: 'claim',
      resourceId: saved.id,
      metadata: { patientId: dto.patientId },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async updateClaim(id: string, dto: UpdateClaimDto, userId: string, ip: string, userAgent?: string) {
    const claim = await this.claimRepo.findOne({ where: { id } });
    if (!claim) throw new NotFoundException('Claim not found');
    // Explicit field assignment to prevent mass assignment vulnerability
    if (dto.patientId !== undefined) claim.patientId = dto.patientId;
    if (dto.providerId !== undefined) claim.providerId = dto.providerId;
    if (dto.status !== undefined) claim.status = dto.status;
    if (dto.amount !== undefined) claim.amount = String(dto.amount);
    if (dto.dateOfService !== undefined) claim.dateOfService = new Date(dto.dateOfService);
    if (dto.description !== undefined) claim.description = dto.description;
    const saved = await this.claimRepo.save(claim);
    await this.audit.log({
      userId,
      action: 'claim.update',
      resource: 'claim',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async findAllClaims(patientId?: string, status?: ClaimStatus) {
    const qb = this.claimRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.patient', 'patient')
      .orderBy('c.dateOfService', 'DESC');
    if (patientId) qb.andWhere('c.patientId = :patientId', { patientId });
    if (status) qb.andWhere('c.status = :status', { status });
    return qb.getMany();
  }

  async findOneClaim(id: string) {
    const c = await this.claimRepo.findOne({ where: { id }, relations: ['patient'] });
    if (!c) throw new NotFoundException('Claim not found');
    return c;
  }

  async checkEligibility(dto: CheckEligibilityDto, userId: string, ip: string, userAgent?: string) {
    const record = this.eligibilityRepo.create({
      patientId: dto.patientId,
      payerName: dto.payerName,
      memberId: dto.memberId ?? null,
      groupNumber: dto.groupNumber ?? null,
      eligibilityStatus: dto.eligibilityStatus ?? 'active',
      coverageStart: dto.coverageStart ? new Date(dto.coverageStart) : null,
      coverageEnd: dto.coverageEnd ? new Date(dto.coverageEnd) : null,
      benefits: dto.benefits ?? null,
      checkedAt: new Date(),
    });
    const saved = await this.eligibilityRepo.save(record);
    await this.audit.log({
      userId,
      action: 'eligibility.check',
      resource: 'insurance_eligibility',
      resourceId: saved.id,
      metadata: { patientId: dto.patientId },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async getEligibilityHistory(patientId: string, limit = 20) {
    return this.eligibilityRepo.find({
      where: { patientId },
      order: { checkedAt: 'DESC' },
      take: limit,
    });
  }
}
