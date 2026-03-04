import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../patient/entities/patient.entity';
import { Appointment } from '../scheduling/entities/appointment.entity';
import { Referral } from '../referral/entities/referral.entity';
import { Claim } from '../billing/entities/claim.entity';
import { ClinicalReportingService } from './clinical-reporting.service';
import { ClinicalReportingController } from './clinical-reporting.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Patient, Appointment, Referral, Claim]),
  ],
  providers: [ClinicalReportingService],
  controllers: [ClinicalReportingController],
  exports: [ClinicalReportingService],
})
export class ClinicalReportingModule {}
