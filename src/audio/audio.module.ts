import { Module } from '@nestjs/common';
import { AudioController } from './audio.controller';
import { AudioService } from './audio.service';
import { GoogleSttService } from './google-stt.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AudioController],
  providers: [AudioService, GoogleSttService],
  exports: [AudioService],
})
export class AudioModule {}
