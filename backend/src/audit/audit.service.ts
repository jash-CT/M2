import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private repo: Repository<AuditLog>,
  ) {}

  async log(params: {
    userId: string | null;
    action: string;
    resource: string;
    resourceId?: string | null;
    metadata?: Record<string, unknown> | null;
    ipAddress: string;
    userAgent?: string | null;
  }) {
    // Fetch last log to create tamper-evident chain
    const lastLog = await this.repo.findOne({
      where: {},
      order: { createdAt: 'DESC' },
    });

    const log = this.repo.create(params);

    // Chain to previous log
    if (lastLog && lastLog.signature) {
      log.previousLogHash = lastLog.signature;
    }

    // Save first to get createdAt timestamp
    await this.repo.save(log);

    // Compute and save signature
    const signingKey = process.env.AUDIT_SIGNING_KEY || '';
    log.signature = this.computeSignature(log, signingKey);
    return this.repo.save(log);
  }

  private computeSignature(log: AuditLog, secretKey: string): string {
    const data = `${log.userId || ''}t${log.action}|${log.resource}|${log.createdAt?.toISOString() || ''}|${log.previousLogHash || ''}`;
    return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
  }

  async log(params: {
    userId: string | null;
    action: string;
    resource: string;
    resourceId?: string | null;
    metadata?: Record<string, unknown> | null;
    ipAddress: string;
    userAgent?: string | null;
  }) {
    const log = this.repo.create(params);
    return this.repo.save(log);
  }

  async findRecent(resource?: string, limit = 100) {
    const qb = this.repo.createQueryBuilder('log').orderBy('log.createdAt', 'DESC').take(limit);
    if (resource) qb.andWhere('log.resource = :resource', { resource });
    return qb.getMany();
  }
}
