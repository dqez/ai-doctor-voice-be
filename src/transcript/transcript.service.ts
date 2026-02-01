import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTranscriptDto } from './dto/update-transcript.dto';
import {
  TranscriptSegment,
  ExaminationSession,
} from '../generated/prisma/client';

@Injectable()
export class TranscriptService {
  constructor(private readonly prisma: PrismaService) {}

  async getTranscriptsBySession(
    sessionId: string,
  ): Promise<TranscriptSegment[]> {
    // Verify session exists
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return this.prisma.transcriptSegment.findMany({
      where: { sessionId },
      orderBy: { startMs: 'asc' },
    });
  }

  async updateSegment(
    id: string,
    dto: UpdateTranscriptDto,
  ): Promise<TranscriptSegment> {
    const segment = await this.prisma.transcriptSegment.findUnique({
      where: { id },
    });

    if (!segment) {
      throw new NotFoundException('Transcript segment not found');
    }

    return this.prisma.transcriptSegment.update({
      where: { id },
      data: { text: dto.text },
    });
  }

  async finalizeTranscript(sessionId: string): Promise<ExaminationSession> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return this.prisma.examinationSession.update({
      where: { id: sessionId },
      data: { status: 'processing' },
    });
  }
}
