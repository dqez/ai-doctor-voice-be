import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { AnalysisResponseDto } from './dto/analysis-response.dto';

@Controller('sessions/:sessionId/analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Get()
  async getAnalysis(
    @Param('sessionId') sessionId: string,
  ): Promise<AnalysisResponseDto | null> {
    const record = await this.analysisService.getAnalysis(sessionId);
    return record ? AnalysisResponseDto.fromMedicalRecord(record) : null;
  }

  /**
   * Get analysis status for polling
   * GET /sessions/:sessionId/analysis/status
   */
  @Get('status')
  async getAnalysisStatus(
    @Param('sessionId') sessionId: string,
  ): Promise<{ status: string; updatedAt: Date }> {
    return this.analysisService.getAnalysisStatus(sessionId);
  }

  /**
   * Trigger AI analysis using Gemini
   * POST /sessions/:sessionId/analysis/trigger
   */
  @Post('trigger')
  async triggerAnalysis(
    @Param('sessionId') sessionId: string,
  ): Promise<AnalysisResponseDto> {
    const record = await this.analysisService.triggerAnalysis(sessionId);
    return AnalysisResponseDto.fromMedicalRecord(record);
  }

  @Put('draft')
  async updateDraft(
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateDraftDto,
  ): Promise<AnalysisResponseDto> {
    const record = await this.analysisService.updateDraft(sessionId, dto);
    return AnalysisResponseDto.fromMedicalRecord(record);
  }

  /**
   * Finalize analysis
   * POST /sessions/:sessionId/analysis/finalize
   */
  @Post('finalize')
  async finalizeAnalysis(
    @Param('sessionId') sessionId: string,
  ): Promise<AnalysisResponseDto> {
    const record = await this.analysisService.finalizeAnalysis(sessionId);
    return AnalysisResponseDto.fromMedicalRecord(record);
  }
}
