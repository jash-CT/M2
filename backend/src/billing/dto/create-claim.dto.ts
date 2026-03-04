import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClaimDto {
  @ApiProperty()
  @IsString()
  patientId: string;

  @ApiProperty()
  @IsString()
  providerId: string;

  @ApiProperty()
  @IsDateString()
  dateOfService: string;

  @ApiProperty()
  @IsNumber()
  amount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cptCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  diagnosisCode?: string;
}
