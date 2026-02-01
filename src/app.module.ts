import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { PatientModule } from './patient/patient.module';
import { SessionModule } from './session/session.module';
import { TranscriptModule } from './transcript/transcript.module';
import { AnalysisModule } from './analysis/analysis.module';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [
    PrismaModule,
    PatientModule,
    SessionModule,
    TranscriptModule,
    AnalysisModule,
    ReviewModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
