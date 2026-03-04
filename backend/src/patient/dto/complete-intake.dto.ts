import { IsObject, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CompleteIntakeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  formData?: Record<string, unknown>;
}
