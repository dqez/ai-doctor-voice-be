import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { SearchPatientDto } from './dto/search-patient.dto';
import { PatientResponseDto } from './dto/patient-response.dto';

@Injectable()
export class PatientService {
  constructor(private readonly prisma: PrismaService) {}

  async searchPatients(dto: SearchPatientDto): Promise<PatientResponseDto[]> {
    const where: {
      role: string;
      name?: {
        contains: string;
        mode: 'insensitive';
      };
      phone?: {
        contains: string;
      };
    } = {
      role: 'patient',
    };

    if (dto.name) {
      where.name = {
        contains: dto.name,
        mode: 'insensitive',
      };
    }

    if (dto.phone) {
      where.phone = {
        contains: dto.phone,
      };
    }

    return await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birthDate: true,
        gender: true,
        role: true,
      },
    });
  }

  async createPatient(dto: CreatePatientDto): Promise<PatientResponseDto> {
    const { dob, ...rest } = dto;
    return await this.prisma.user.create({
      data: {
        ...rest,
        role: 'patient',
        birthDate: dob ? new Date(dob) : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birthDate: true,
        gender: true,
        role: true,
      },
    });
  }
}
