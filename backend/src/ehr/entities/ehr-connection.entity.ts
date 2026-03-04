import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { EhrSyncLog } from './ehr-sync-log.entity';

export enum EhrVendor {
  EPIC = 'epic',
  CERNER = 'cerner',
  ALLSCRIPTS = 'allscripts',
  ATHENA = 'athena',
  CUSTOM_FHIR = 'custom_fhir',
}

@Entity('ehr_connections')
export class EhrConnection extends BaseEntity {
  @Column()
  name: string;

  @Column({ type: 'enum', enum: EhrVendor })
  vendor: EhrVendor;

  @Column()
  baseUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, unknown> | null;

  @Column({ nullable: true })
  clientId: string | null;

  @Column({ nullable: true })
  clientSecretEncrypted: string | null;

  @Column({ nullable: true })
  lastSyncAt: Date | null;

  @OneToMany(() => EhrSyncLog, (log) => log.connection)
  syncLogs: EhrSyncLog[];
}
