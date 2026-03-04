import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EhrConnection } from './entities/ehr-connection.entity';
import { EhrSyncLog } from './entities/ehr-sync-log.entity';
import { EhrService } from './ehr.service';
import { EhrController } from './ehr.controller';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([EhrConnection, EhrSyncLog]),
    AuditModule,
  ],
  providers: [EhrService],
  controllers: [EhrController],
  exports: [EhrService],
})
export class EhrModule {}
