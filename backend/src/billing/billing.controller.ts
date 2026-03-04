import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { CheckEligibilityDto } from './dto/check-eligibility.dto';
import { ClaimStatus } from './entities/claim.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('billing')
@Controller('billing')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BillingController {
  constructor(private billing: BillingService) {}

  @Post('claims')
  createClaim(
    @Body() dto: CreateClaimDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.billing.createClaim(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Patch('claims/:id')
  updateClaim(
    @Param('id') id: string,
    @Body() dto: UpdateClaimDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.billing.updateClaim(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get('claims')
  findAllClaims(@Query('patientId') patientId?: string, @Query('status') status?: ClaimStatus) {
    return this.billing.findAllClaims(patientId, status);
  }

  @Get('claims/:id')
  findOneClaim(@Param('id') id: string) {
    return this.billing.findOneClaim(id);
  }

  @Post('eligibility')
  checkEligibility(
    @Body() dto: CheckEligibilityDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.billing.checkEligibility(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get('eligibility/:patientId')
  getEligibilityHistory(@Param('patientId') patientId: string, @Query('limit') limit?: string) {
    return this.billing.getEligibilityHistory(patientId, limit ? parseInt(limit, 10) : 20);
  }
}
