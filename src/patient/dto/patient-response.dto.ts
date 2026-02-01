import { IsString, IsEmail, IsOptional, IsDate } from 'class-validator';

export class PatientResponseDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone: string | null;

  @IsOptional()
  @IsDate()
  birthDate: Date | null;

  @IsOptional()
  @IsString()
  gender: string | null;

  @IsOptional()
  @IsString()
  role: string | null;
}
