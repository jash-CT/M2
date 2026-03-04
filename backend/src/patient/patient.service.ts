import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CompleteIntakeDto } from './dto/complete-intake.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Patient)
    private repo: Repository<Patient>,
    private audit: AuditService,
  ) {}

  private async nextMrn(): Promise<string> {
    const last = await this.repo
      .createQueryBuilder('p')
      .select('p.mrn')
      .where("p.mrn ~ '^MRN[0-9]+$'")
      .orderBy('p.createdAt', 'DESC')
      .getOne();
    const num = last ? parseInt(last.mrn.replace('MRN', ''), 10) + 1 : 1;
    return `MRN${String(num).padStart(8, '0')}`;
  }

  async create(dto: CreatePatientDto, userId: string, ip: string, userAgent?: string) {
    const mrn = await this.nextMrn();
    const patient = this.repo.create({ ...dto, mrn, status: 'intake' });
    const saved = await this.repo.save(patient);
    await this.audit.log({
      userId,
      action: 'patient.create',
      resource: 'patient',
      resourceId: saved.id,
      metadata: { mrn: saved.mrn },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async findAll(status?: string) {
    const qb = this.repo.createQueryBuilder('p').orderBy('p.createdAt', 'DESC');
    if (status) qb.andWhere('p.status = :status', { status });
    return qb.getMany();
  }

  async findOne(id: string) {
    const p = await this.repo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Patient not found');
    return p;
  }

  async findByMrn(mrn: string) {
    const p = await this.repo.findOne({ where: { mrn } });
    if (!p) throw new NotFoundException('Patient not found');
    return p;
  }

  async update(id: string, dto: UpdatePatientDto, userId: string, ip: string, userAgent?: string) {
    const patient = await this.findOne(id);
    Object.assign(patient, dto);
    const saved = await this.repo.save(patient);
    await this.audit.log({
      userId,
      action: 'patient.update',
      resource: 'patient',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async completeIntake(id: string, dto: CompleteIntakeDto, userId: string, ip: string, userAgent?: string) {
    const patient = await this.findOne(id);
    patient.intakeFormData = dto.formData ?? patient.intakeFormData;
    patient.intakeCompletedAt = new Date();
    patient.status = 'active';
    const saved = await this.repo.save(patient);
    await this.audit.log({
      userId,
      action: 'patient.intake_complete',
      resource: 'patient',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }
}
