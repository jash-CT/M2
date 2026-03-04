import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EhrVendor } from '../entities/ehr-connection.entity';

export class CreateEhrConnectionDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ enum: EhrVendor })
  @IsEnum(EhrVendor)
  vendor: EhrVendor;

  @ApiProperty()
  @IsString()
  baseUrl: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clientId?: string;
}
