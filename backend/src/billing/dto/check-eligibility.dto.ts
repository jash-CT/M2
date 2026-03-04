import { IsString, IsOptional, IsObject, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckEligibilityDto {
  @ApiProperty()
  @IsString()
  patientId: string;

  @ApiProperty()
  @IsString()
  payerName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  memberId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  groupNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eligibilityStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  coverageStart?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  coverageEnd?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  benefits?: Record<string, unknown>;
}
