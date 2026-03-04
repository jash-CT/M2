import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, AppointmentStatus } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SchedulingService {
  constructor(
    @InjectRepository(Appointment)
    private repo: Repository<Appointment>,
    private audit: AuditService,
  ) {}

  async create(dto: CreateAppointmentDto, userId: string, ip: string, userAgent?: string) {
    await this.checkSlotAvailable(dto.providerId, new Date(dto.startAt), new Date(dto.endAt), null);
    const apt = this.repo.create(dto);
    const saved = await this.repo.save(apt);
    await this.audit.log({
      userId,
      action: 'appointment.create',
      resource: 'appointment',
      resourceId: saved.id,
      metadata: { patientId: dto.patientId, providerId: dto.providerId },
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  private async checkSlotAvailable(providerId: string, start: Date, end: Date, excludeId: string | null) {
    const overlapping = await this.repo
      .createQueryBuilder('a')
      .where('a.providerId = :providerId', { providerId })
      .andWhere('a.status NOT IN (:...statuses)', {
        statuses: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW],
      })
      .andWhere(
        '(a.startAt < :end AND a.endAt > :start)',
        { start, end },
      )
      .getMany();
    const conflict = excludeId ? overlapping.filter((a) => a.id !== excludeId) : overlapping;
    if (conflict.length > 0) throw new ConflictException('Time slot conflicts with existing appointment');
  }

  async findAll(filters: { patientId?: string; providerId?: string; start?: string; end?: string }) {
    const qb = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.patient', 'patient')
      .orderBy('a.startAt', 'ASC');
    if (filters.patientId) qb.andWhere('a.patientId = :patientId', { patientId: filters.patientId });
    if (filters.providerId) qb.andWhere('a.providerId = :providerId', { providerId: filters.providerId });
    if (filters.start)
      qb.andWhere('a.startAt >= :start', { start: filters.start });
    if (filters.end)
      qb.andWhere('a.endAt <= :end', { end: filters.end });
    return qb.getMany();
  }

  async findOne(id: string) {
    const a = await this.repo.findOne({ where: { id }, relations: ['patient'] });
    if (!a) throw new NotFoundException('Appointment not found');
    return a;
  }

  async update(id: string, dto: UpdateAppointmentDto, userId: string, ip: string, userAgent?: string) {
    const apt = await this.findOne(id);
    if (dto.startAt != null || dto.endAt != null) {
      const start = dto.startAt ? new Date(dto.startAt) : apt.startAt;
      const end = dto.endAt ? new Date(dto.endAt) : apt.endAt;
      await this.checkSlotAvailable(apt.providerId, start, end, id);
    }
    Object.assign(apt, dto);
    const saved = await this.repo.save(apt);
    await this.audit.log({
      userId,
      action: 'appointment.update',
      resource: 'appointment',
      resourceId: id,
      ipAddress: ip,
      userAgent,
    });
    return saved;
  }

  async getAvailability(providerId: string, start: string, end: string) {
    const appointments = await this.repo
      .createQueryBuilder('a')
      .where('a.providerId = :providerId', { providerId })
      .andWhere('a.startAt >= :start', { start: new Date(start) })
      .andWhere('a.endAt <= :end', { end: new Date(end) })
      .andWhere('a.status IN (:...statuses)', {
        statuses: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED, AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS],
      })
      .orderBy('a.startAt', 'ASC')
      .getMany();
    return { providerId, start, end, bookedSlots: appointments };
  }
}
