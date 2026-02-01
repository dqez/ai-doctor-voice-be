import { Controller, Post, Param, Body } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CompareDto } from './dto/compare.dto';
import { ComparisonRecord } from '../generated/prisma/client';

@Controller('sessions/:sessionId/review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post('compare')
  async createComparison(
    @Param('sessionId') sessionId: string,
    @Body() dto: CompareDto,
  ): Promise<ComparisonRecord> {
    return this.reviewService.createComparison(sessionId, dto);
  }
}
