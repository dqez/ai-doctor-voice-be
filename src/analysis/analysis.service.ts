import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GeminiService } from './gemini.service';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { MedicalRecord } from '../generated/prisma/client';

@Injectable()
export class AnalysisService {
  private readonly logger = new Logger(AnalysisService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiService,
  ) {}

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

  /**
   * Get analysis status for polling
   */
  async getAnalysisStatus(
    sessionId: string,
  ): Promise<{ status: string; updatedAt: Date }> {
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
      return { status: 'pending', updatedAt: session.updatedAt };
    }

    return { status: medicalRecord.status, updatedAt: medicalRecord.updatedAt };
  }

  /**
   * Trigger AI analysis using Gemini
   * Reads transcript from database and generates SOAP notes
   */
  async triggerAnalysis(sessionId: string): Promise<MedicalRecord> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Get transcript segments
    const segments = await this.prisma.transcriptSegment.findMany({
      where: { sessionId },
      orderBy: { startMs: 'asc' },
    });

    if (segments.length === 0) {
      throw new BadRequestException(
        'No transcript found. Please upload audio first.',
      );
    }

    // Check for existing record
    const existingRecord = await this.prisma.medicalRecord.findFirst({
      where: { sessionId },
    });

    // DEDUPLICATION: Prevent concurrent analysis requests
    if (existingRecord?.status === 'processing') {
      this.logger.warn(
        `Analysis already in progress for session ${sessionId}, skipping duplicate request`,
      );
      throw new BadRequestException(
        'Analysis is already in progress. Please wait.',
      );
    }

    // Build transcript text
    const transcriptText = segments
      .map((seg) => `${seg.speaker || 'Unknown'}: ${seg.text}`)
      .join('\n');

    this.logger.log(
      `Triggering AI analysis for session ${sessionId} with ${segments.length} segments`,
    );

    // Mark as processing
    if (existingRecord) {
      await this.prisma.medicalRecord.update({
        where: { id: existingRecord.id },
        data: { status: 'processing' },
      });
    }

    try {
      // Call Gemini for analysis
      const analysis = await this.gemini.analyzeTranscript(transcriptText);

      this.logger.log(
        `AI analysis completed for session ${sessionId}, saving to database...`,
      );

      const analysisData = {
        subjective: analysis.subjective,
        objective: analysis.objective,
        assessment: analysis.assessment,
        plan: analysis.plan,
        diagnosis: analysis.diagnosis,
        icdCodes: analysis.icdCodes,
        status: 'draft',
        updatedAt: new Date(),
      };

      let result: MedicalRecord;

      if (existingRecord) {
        result = await this.prisma.medicalRecord.update({
          where: { id: existingRecord.id },
          data: analysisData,
        });
      } else {
        result = await this.prisma.medicalRecord.create({
          data: {
            sessionId,
            ...analysisData,
          },
        });
      }

      this.logger.log(
        `✅ Analysis completed successfully for session ${sessionId}, returning response...`,
      );

      return result;
    } catch (error) {
      // Mark as error if analysis fails
      this.logger.error(
        `AI analysis failed for session ${sessionId}: ${error}`,
      );

      if (existingRecord) {
        await this.prisma.medicalRecord.update({
          where: { id: existingRecord.id },
          data: { status: 'error' },
        });
      }

      throw error;
    }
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
      throw new NotFoundException('Medical record not found for this session');
    }

    return this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: {
        ...dto,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Finalize the analysis
   */
  async finalizeAnalysis(sessionId: string): Promise<MedicalRecord> {
    const medicalRecord = await this.prisma.medicalRecord.findFirst({
      where: { sessionId },
    });

    if (!medicalRecord) {
      throw new NotFoundException('Medical record not found');
    }

    return this.prisma.medicalRecord.update({
      where: { id: medicalRecord.id },
      data: {
        status: 'finalized',
        updatedAt: new Date(),
      },
    });
  }
}
