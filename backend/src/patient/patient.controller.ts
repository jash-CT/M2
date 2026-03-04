import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PatientService } from './patient.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CompleteIntakeDto } from './dto/complete-intake.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('patients')
@Controller('patients')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PatientController {
  constructor(private patient: PatientService) {}

  @Post()
  create(
    @Body() dto: CreatePatientDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers: { 'user-agent'?: string } },
  ) {
    return this.patient.create(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.patient.findAll(status);
  }

  @Get('mrn/:mrn')
  findByMrn(@Param('mrn') mrn: string) {
    return this.patient.findByMrn(mrn);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.patient.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePatientDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers: { 'user-agent'?: string } },
  ) {
    return this.patient.update(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Post(':id/intake/complete')
  completeIntake(
    @Param('id') id: string,
    @Body() dto: CompleteIntakeDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers: { 'user-agent'?: string } },
  ) {
    return this.patient.completeIntake(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }
}
