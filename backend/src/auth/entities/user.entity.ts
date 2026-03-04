import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Exclude } from 'class-transformer';
import { AuditLog } from '../../audit/entities/audit-log.entity';

export enum UserRole {
  ADMIN = 'admin',
  PROVIDER = 'provider',
  NURSE = 'nurse',
  SCHEDULER = 'scheduler',
  BILLING = 'billing',
  FRONT_DESK = 'front_desk',
}

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.FRONT_DESK })
  role: UserRole;

  @Column({ nullable: true })
  npi: string | null;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => AuditLog, (log) => log.user)
  auditLogs: AuditLog[];
}
