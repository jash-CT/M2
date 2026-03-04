import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { EhrService } from './ehr.service';
import { CreateEhrConnectionDto } from './dto/create-ehr-connection.dto';
import { UpdateEhrConnectionDto } from './dto/update-ehr-connection.dto';
import { SyncEhrDto } from './dto/sync-ehr.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../auth/entities/user.entity';

@ApiTags('ehr')
@Controller('ehr')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EhrController {
  constructor(private ehr: EhrService) {}

  @Post('connections')
  createConnection(
    @Body() dto: CreateEhrConnectionDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.ehr.createConnection(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Patch('connections/:id')
  updateConnection(
    @Param('id') id: string,
    @Body() dto: UpdateEhrConnectionDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.ehr.updateConnection(id, dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get('connections')
  listConnections() {
    return this.ehr.listConnections();
  }

  @Get('connections/:id')
  getConnection(@Param('id') id: string) {
    return this.ehr.getConnection(id);
  }

  @Post('sync')
  sync(
    @Body() dto: SyncEhrDto,
    @CurrentUser() user: User,
    @Req() req: { ip: string; headers?: { 'user-agent'?: string } },
  ) {
    return this.ehr.sync(dto, user.id, req.ip || '0.0.0.0', req.headers?.['user-agent']);
  }

  @Get('sync-logs')
  getSyncLogs(@Query('connectionId') connectionId?: string, @Query('limit') limit?: string) {
    return this.ehr.getSyncLogs(connectionId, limit ? parseInt(limit, 10) : 50);
  }

  @Get('connections/:id/fetch')
  fetchFromEhr(
    @Param('id') id: string,
    @Query('resourceType') resourceType: string,
    @Query('externalId') externalId: string,
  ) {
    return this.ehr.fetchFromEhr(id, resourceType, externalId);
  }
}
