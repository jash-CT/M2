import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
    const log = this.repo.create(params);
    return this.repo.save(log);
  }

  async findRecent(resource?: string, limit = 100) {
    const qb = this.repo.createQueryBuilder('log').orderBy('log.createdAt', 'DESC').take(limit);
    if (resource) qb.andWhere('log.resource = :resource', { resource });
    return qb.getMany();
  }
}
