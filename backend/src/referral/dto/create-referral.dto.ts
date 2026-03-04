import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReferralPriority } from '../entities/referral.entity';

export class CreateReferralDto {
  @ApiProperty()
  @IsString()
  patientId: string;

  @ApiProperty()
  @IsString()
  referringProviderId: string;

  @ApiProperty()
  @IsString()
  referredToProviderId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clinicalSummary?: string;

  @ApiPropertyOptional({ enum: ReferralPriority })
  @IsOptional()
  @IsEnum(ReferralPriority)
  priority?: ReferralPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
