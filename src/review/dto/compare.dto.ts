import {
  IsObject,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CompareDto {
  @IsObject()
  aiResults: Record<string, any>;

  @IsObject()
  doctorResults: Record<string, any>;

  @IsObject()
  comparison: Record<string, any>;

  @IsNumber()
  @Min(0)
  @Max(100)
  matchScore: number;

  @IsOptional()
  @IsUUID()
  medicalRecordId?: string;
}
