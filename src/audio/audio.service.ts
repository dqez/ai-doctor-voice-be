import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleSttService, TranscriptionResult } from './google-stt.service';
import { TranscriptSegment } from '../generated/prisma/client';

export interface AudioProcessingResult {
  transcriptId: string;
  segments: TranscriptSegment[];
  durationMs: number;
  fullText: string;
}

@Injectable()
export class AudioService {
  private readonly logger = new Logger(AudioService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly googleStt: GoogleSttService,
  ) {}

  /**
   * Process audio file: transcribe and save segments to database
   * @param sessionId - Session ID to associate transcript with
   * @param audioBuffer - Audio file buffer
   * @returns Processing result with saved segments
   */
  async processAudio(
    sessionId: string,
    audioBuffer: Buffer,
  ): Promise<AudioProcessingResult> {
    this.logger.log(`Processing audio for session ${sessionId}`);

    // Verify session exists
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    // Delete existing segments (replace on re-upload)
    await this.prisma.transcriptSegment.deleteMany({
      where: { sessionId },
    });

    // Transcribe audio using Google STT
    let transcriptionResult: TranscriptionResult;

    // Use long-running for audio > 1 minute (roughly > 1MB for WebM/Opus)
    if (audioBuffer.length > 1024 * 1024) {
      transcriptionResult = await this.googleStt.transcribeLong(audioBuffer);
    } else {
      transcriptionResult = await this.googleStt.transcribe(audioBuffer);
    }

    // Save segments to database
    const savedSegments = await this.saveSegments(
      sessionId,
      transcriptionResult,
    );

    // Update session status
    await this.prisma.examinationSession.update({
      where: { id: sessionId },
      data: {
        status: 'transcribed',
        updatedAt: new Date(),
      },
    });

    this.logger.log(
      `Processed audio for session ${sessionId}: ${savedSegments.length} segments`,
    );

    return {
      transcriptId: sessionId,
      segments: savedSegments,
      durationMs: transcriptionResult.durationMs,
      fullText: transcriptionResult.fullText,
    };
  }

  /**
   * Save transcript segments to database
   */
  private async saveSegments(
    sessionId: string,
    transcription: TranscriptionResult,
  ): Promise<TranscriptSegment[]> {
    const segments: TranscriptSegment[] = [];

    for (const seg of transcription.segments) {
      const saved = await this.prisma.transcriptSegment.create({
        data: {
          sessionId,
          speaker: seg.speaker,
          text: seg.text,
          startMs: seg.startMs,
          endMs: seg.endMs,
          confidence: seg.confidence,
        },
      });
      segments.push(saved);
    }

    return segments;
  }

  /**
   * Get all transcript segments for a session
   */
  async getTranscript(sessionId: string): Promise<TranscriptSegment[]> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    return this.prisma.transcriptSegment.findMany({
      where: { sessionId },
      orderBy: { startMs: 'asc' },
    });
  }

  /**
   * Update a transcript segment text
   */
  async updateSegment(
    sessionId: string,
    segmentId: string,
    text: string,
  ): Promise<TranscriptSegment> {
    // Verify segment exists and belongs to session
    const segment = await this.prisma.transcriptSegment.findFirst({
      where: {
        id: segmentId,
        sessionId,
      },
    });

    if (!segment) {
      throw new NotFoundException(`Segment ${segmentId} not found in session`);
    }

    return this.prisma.transcriptSegment.update({
      where: { id: segmentId },
      data: {
        text,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Finalize transcript (mark ready for AI analysis)
   */
  async finalizeTranscript(sessionId: string): Promise<void> {
    const session = await this.prisma.examinationSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    await this.prisma.examinationSession.update({
      where: { id: sessionId },
      data: {
        status: 'transcript_finalized',
        updatedAt: new Date(),
      },
    });

    this.logger.log(`Finalized transcript for session ${sessionId}`);
  }
}
