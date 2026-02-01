import { IsNotEmpty, IsString } from 'class-validator';

export class UploadAudioDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;
}

export class AudioUploadResponseDto {
  transcriptId: string;
  segmentCount: number;
  durationMs: number;
  status: string;
}
