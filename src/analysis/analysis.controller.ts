import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { MedicalRecord } from '../generated/prisma/client';

@Controller('sessions/:sessionId/analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Get()
  async getAnalysis(
    @Param('sessionId') sessionId: string,
  ): Promise<MedicalRecord | null> {
    return this.analysisService.getAnalysis(sessionId);
  }

  @Post('trigger')
  async triggerAnalysis(
    @Param('sessionId') sessionId: string,
  ): Promise<MedicalRecord> {
    return this.analysisService.triggerAnalysis(sessionId);
  }

  @Put('draft')
  async updateDraft(
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateDraftDto,
  ): Promise<MedicalRecord> {
    return this.analysisService.updateDraft(sessionId, dto);
  }
}
