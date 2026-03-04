import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('audit')
@Controller('audit')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private audit: AuditService) {}

  @Get('logs')
  getLogs(@Query('resource') resource?: string, @Query('limit') limit?: string) {
    return this.audit.findRecent(resource, limit ? parseInt(limit, 10) : 100);
  }
}
