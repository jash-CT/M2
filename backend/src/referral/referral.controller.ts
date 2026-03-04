import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReferralService } from './referral.service';
import { CreateReferralDto } from './dto/create-referral.dto';
import { UpdateReferralDto } from './dto/update-referral.dto';
import { ReferralStatus } from './entities/referral.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('referrals')
@Controller('referrals')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReferralController {
  constructor(private referral: ReferralService) {}

  @Post()
  create(
    @Body() dto: CreateReferralDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.referral.create(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get()
  findAll(@Query('patientId') patientId?: string, @Query('status') status?: ReferralStatus) {
    return this.referral.findAll(patientId, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.referral.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateReferralDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.referral.update(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ReferralStatus,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.referral.updateStatus(id, status, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }
}
