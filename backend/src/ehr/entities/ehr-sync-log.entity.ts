import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { EhrConnection } from './ehr-connection.entity';

@Entity('ehr_sync_logs')
export class EhrSyncLog extends BaseEntity {
  @Column()
  connectionId: string;

  @ManyToOne(() => EhrConnection, (c) => c.syncLogs, { onDelete: 'CASCADE' })
  @JoinColumn()
  connection: EhrConnection;

  @Column()
  resourceType: string;

  @Column({ nullable: true })
  externalId: string | null;

  @Column({ nullable: true })
  internalId: string | null;

  @Column({ default: 'success' })
  status: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;
}
