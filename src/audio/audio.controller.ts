import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AudioService, AudioProcessingResult } from './audio.service';
import { TranscriptSegment } from '../generated/prisma/client';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

@Controller('sessions/:sessionId')
export class AudioController {
  private readonly logger = new Logger(AudioController.name);

  constructor(private readonly audioService: AudioService) {}

  /**
   * Upload audio file for transcription
   * POST /sessions/:sessionId/audio
   */
  @Post('audio')
  @UseInterceptors(FileInterceptor('audio'))
  async uploadAudio(
    @Param('sessionId') sessionId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({
            fileType: /(audio\/(webm|mp3|wav|ogg|mpeg)|video\/webm)/,
          }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ): Promise<AudioProcessingResult> {
    this.logger.log(
      `Received audio upload for session ${sessionId}: ${file.originalname} (${file.size} bytes)`,
    );

    if (!file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Empty audio file');
    }

    return this.audioService.processAudio(sessionId, file.buffer);
  }

  /**
   * Get transcript segments for a session
   * GET /sessions/:sessionId/transcript
   */
  @Get('transcript')
  async getTranscript(
    @Param('sessionId') sessionId: string,
  ): Promise<TranscriptSegment[]> {
    return this.audioService.getTranscript(sessionId);
  }

  /**
   * Update a transcript segment
   * PUT /sessions/:sessionId/transcript/:segmentId
   */
  @Put('transcript/:segmentId')
  async updateSegment(
    @Param('sessionId') sessionId: string,
    @Param('segmentId') segmentId: string,
    @Body('text') text: string,
  ): Promise<TranscriptSegment> {
    if (!text || text.trim().length === 0) {
      throw new BadRequestException('Text is required');
    }
    return this.audioService.updateSegment(sessionId, segmentId, text);
  }

  /**
   * Finalize transcript (mark ready for AI analysis)
   * POST /sessions/:sessionId/transcript/finalize
   */
  @Post('transcript/finalize')
  async finalizeTranscript(
    @Param('sessionId') sessionId: string,
  ): Promise<{ success: boolean; message: string }> {
    await this.audioService.finalizeTranscript(sessionId);
    return {
      success: true,
      message: 'Transcript finalized and ready for AI analysis',
    };
  }
}
