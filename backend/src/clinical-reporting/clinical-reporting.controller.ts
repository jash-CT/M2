import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ClinicalReportingService } from './clinical-reporting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('clinical-reporting')
@Controller('clinical-reporting')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ClinicalReportingController {
  constructor(private reporting: ClinicalReportingService) {}

  @Get('dashboard')
  getDashboard(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reporting.getDashboardMetrics(startDate, endDate);
  }

  @Get('patient-census')
  getPatientCensus() {
    return this.reporting.getPatientCensus();
  }

  @Get('referral-summary')
  getReferralSummary() {
    return this.reporting.getReferralSummaryByStatus();
  }

  @Get('claims-summary')
  getClaimsSummary() {
    return this.reporting.getClaimsByStatus();
  }
}
