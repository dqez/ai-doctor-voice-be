import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CompareDto } from './dto/compare.dto';
import { ComparisonRecord } from '../generated/prisma/client';

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  async createComparison(
    sessionId: string,
    dto: CompareDto,
  ): Promise<ComparisonRecord> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return this.prisma.comparisonRecord.create({
      data: {
        sessionId,
        aiResults: dto.aiResults,
        doctorResults: dto.doctorResults,
        comparison: dto.comparison,
        matchScore: dto.matchScore,
        medicalRecordId: dto.medicalRecordId,
      },
    });
  }
}
