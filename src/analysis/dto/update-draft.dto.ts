import { IsOptional, IsString, IsArray } from 'class-validator';

export class UpdateDraftDto {
  @IsOptional()
  @IsString()
  subjective?: string;

  @IsOptional()
  @IsString()
  objective?: string;

  @IsOptional()
  @IsString()
  assessment?: string;

  @IsOptional()
  @IsString()
  plan?: string;

  @IsOptional()
  @IsArray()
  icdCodes?: Array<{ code: string; description: string }>;
}
