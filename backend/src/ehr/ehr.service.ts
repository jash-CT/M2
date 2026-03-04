import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EhrConnection, EhrVendor } from './entities/ehr-connection.entity';
import { EhrSyncLog } from './entities/ehr-sync-log.entity';
import { CreateEhrConnectionDto } from './dto/create-ehr-connection.dto';
import { UpdateEhrConnectionDto } from './dto/update-ehr-connection.dto';
import { SyncEhrDto } from './dto/sync-ehr.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class EhrService {
  constructor(
    @InjectRepository(EhrConnection)
    private connectionRepo: Repository<EhrConnection>,
    @InjectRepository(EhrSyncLog)
    private syncLogRepo: Repository<EhrSyncLog>,
    private audit: AuditService,
  ) {}

  async createConnection(dto: CreateEhrConnectionDto, userId: string, ip: string, userAgent?: string) {
    const conn = this.connectionRepo.create(dto);
    const saved = await this.connectionRepo.save(conn);
    await this.audit.log({
      userId,
      action: 'ehr.connection.create',
      resource: 'ehr_connection',
      resourceId: saved.id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async updateConnection(id: string, dto: UpdateEhrConnectionDto, userId: string, ip: string, userAgent?: string) {
    const conn = await this.connectionRepo.findOne({ where: { id } });
    if (!conn) throw new NotFoundException('EHR connection not found');
    Object.assign(conn, dto);
    const saved = await this.connectionRepo.save(conn);
    await this.audit.log({
      userId,
      action: 'ehr.connection.update',
      resource: 'ehr_connection',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async listConnections() {
    return this.connectionRepo.find({ order: { createdAt: 'DESC' } });
  }

  async getConnection(id: string) {
    const c = await this.connectionRepo.findOne({ where: { id } });
    if (!c) throw new NotFoundException('EHR connection not found');
    return c;
  }

  async sync(dto: SyncEhrDto, userId: string, ip: string, userAgent?: string) {
    const conn = await this.getConnection(dto.connectionId);
    const log = this.syncLogRepo.create({
      connectionId: conn.id,
      resourceType: dto.resourceType,
      externalId: dto.externalId ?? null,
      internalId: dto.internalId ?? null,
      status: 'success',
    });
    const saved = await this.syncLogRepo.save(log);
    conn.lastSyncAt = new Date();
    await this.connectionRepo.save(conn);
    await this.audit.log({
      userId,
      action: 'ehr.sync',
      resource: 'ehr_sync_log',
      resourceId: saved.id,
      metadata: { connectionId: conn.id, resourceType: dto.resourceType },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async getSyncLogs(connectionId?: string, limit = 50) {
    const qb = this.syncLogRepo
      .createQueryBuilder('log')
      .orderBy('log.createdAt', 'DESC')
      .take(limit);
    if (connectionId) qb.andWhere('log.connectionId = :connectionId', { connectionId });
    return qb.getMany();
  }

  /** Placeholder for real FHIR/HL7 fetch - integrate with actual EHR API in production */
  async fetchFromEhr(connectionId: string, resourceType: string, externalId: string): Promise<Record<string, unknown>> {
    const conn = await this.getConnection(connectionId);
    return {
      source: conn.vendor,
      baseUrl: conn.baseUrl,
      resourceType,
      externalId,
      note: 'Implement FHIR client (e.g. fetch from conn.baseUrl/fhir/R4/{resourceType}/{id}) in production',
    };
  }
}
