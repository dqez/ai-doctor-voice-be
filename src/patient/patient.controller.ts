import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { PatientService } from './patient.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { SearchPatientDto } from './dto/search-patient.dto';
import { PatientResponseDto } from './dto/patient-response.dto';

@Controller('patients')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get()
  async searchPatients(
    @Query() query: SearchPatientDto,
  ): Promise<PatientResponseDto[]> {
    return this.patientService.searchPatients(query);
  }

  @Post()
  async createPatient(
    @Body() dto: CreatePatientDto,
  ): Promise<PatientResponseDto> {
    return this.patientService.createPatient(dto);
  }
}
