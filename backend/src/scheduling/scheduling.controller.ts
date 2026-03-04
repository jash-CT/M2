import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SchedulingService } from './scheduling.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('scheduling')
@Controller('appointments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SchedulingController {
  constructor(private scheduling: SchedulingService) {}

  @Post()
  create(
    @Body() dto: CreateAppointmentDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.scheduling.create(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get()
  findAll(
    @Query('patientId') patientId?: string,
    @Query('providerId') providerId?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.scheduling.findAll({ patientId, providerId, start, end });
  }

  @Get('availability')
  getAvailability(
    @Query('providerId') providerId: string,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.scheduling.getAvailability(providerId, start, end);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.scheduling.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.scheduling.update(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }
}
