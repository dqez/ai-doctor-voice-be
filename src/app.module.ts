import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { PatientModule } from './patient/patient.module';
import { SessionModule } from './session/session.module';
import { TranscriptModule } from './transcript/transcript.module';
import { AudioModule } from './audio/audio.module';
import { AnalysisModule } from './analysis/analysis.module';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    CommonModule,
    PatientModule,
    SessionModule,
    TranscriptModule,
    AudioModule,
    AnalysisModule,
    ReviewModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
