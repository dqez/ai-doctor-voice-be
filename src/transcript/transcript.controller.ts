import { Controller, Get, Put, Post, Param, Body } from '@nestjs/common';
import { TranscriptService } from './transcript.service';
import { UpdateTranscriptDto } from './dto/update-transcript.dto';
import {
  TranscriptSegment,
  ExaminationSession,
} from '../generated/prisma/client';

@Controller('sessions/:sessionId/transcript')
export class TranscriptController {
  constructor(private readonly transcriptService: TranscriptService) {}

  @Get()
  async getTranscripts(
    @Param('sessionId') sessionId: string,
  ): Promise<TranscriptSegment[]> {
    return this.transcriptService.getTranscriptsBySession(sessionId);
  }

  @Put(':id')
  async updateSegment(
    @Param('id') id: string,
    @Body() dto: UpdateTranscriptDto,
  ): Promise<TranscriptSegment> {
    return this.transcriptService.updateSegment(id, dto);
  }

  @Post('finalize')
  async finalizeTranscript(
    @Param('sessionId') sessionId: string,
  ): Promise<ExaminationSession> {
    return this.transcriptService.finalizeTranscript(sessionId);
  }
}
