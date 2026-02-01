import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { MedicalRecord } from '../generated/prisma/client';

@Injectable()
export class AnalysisService {
  constructor(private readonly prisma: PrismaService) {}

  async getAnalysis(sessionId: string): Promise<MedicalRecord | null> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const medicalRecord = await this.prisma.medicalRecord.findFirst({
      where: { sessionId },
    });

    return medicalRecord || null;
  }

  async triggerAnalysis(sessionId: string): Promise<MedicalRecord> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Mock AI analysis - create or update medical record with dummy SOAP data
    const existingRecord = await this.prisma.medicalRecord.findFirst({
      where: { sessionId },
    });

    const mockData = {
      subjective:
        'Patient reports headache and fever for 2 days. No recent travel history.',
      objective:
        'Temperature: 38.5°C, Blood Pressure: 120/80 mmHg, Heart Rate: 85 bpm',
      assessment: 'Likely viral infection based on symptoms',
      plan: 'Prescribe acetaminophen for fever. Rest and hydration. Follow-up in 3 days if symptoms persist.',
      diagnosis: 'Viral infection with fever and headache',
      icdCodes: [
        { code: 'R50.9', description: 'Fever, unspecified' },
        { code: 'R51', description: 'Headache' },
      ],
      status: 'draft',
    };

    if (existingRecord) {
      return this.prisma.medicalRecord.update({
        where: { id: existingRecord.id },
        data: mockData,
      });
    }

    return this.prisma.medicalRecord.create({
      data: {
        sessionId,
        ...mockData,
      },
    });
  }

  async updateDraft(
    sessionId: string,
    dto: UpdateDraftDto,
  ): Promise<MedicalRecord> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const medicalRecord = await this.prisma.medicalRecord.findFirst({
      where: { sessionId },
    });

    if (!medicalRecord) {
      throw new NotFoundException('Medical record not  found for this session');
    }

    return this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: dto,
    });
  }
}
