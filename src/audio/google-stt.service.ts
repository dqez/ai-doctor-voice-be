import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { SpeechClient, protos } from '@google-cloud/speech';
import { RetryService } from '../common/retry.service';

export interface TranscriptSegment {
  speaker: string | null;
  text: string;
  startMs: number;
  endMs: number;
  confidence: number;
}

export interface TranscriptionResult {
  segments: TranscriptSegment[];
  fullText: string;
  durationMs: number;
}

@Injectable()
export class GoogleSttService {
  private readonly logger = new Logger(GoogleSttService.name);
  private client: SpeechClient | null = null;

  constructor(private readonly retryService: RetryService) {}

  private getClient(): SpeechClient {
    if (!this.client) {
      // Google Cloud SDK sẽ tự động sử dụng GOOGLE_APPLICATION_CREDENTIALS
      this.client = new SpeechClient();
    }
    return this.client;
  }

  /**
   * Transcribe audio buffer using Google Cloud Speech-to-Text
   * @param audioBuffer - Audio data (WebM/Opus format)
   * @returns Transcription result with segments
   */
  async transcribe(audioBuffer: Buffer): Promise<TranscriptionResult> {
    this.logger.log(`Starting transcription for ${audioBuffer.length} bytes`);

    return this.retryService.execute(async () => {
      const client = this.getClient();

      const config: protos.google.cloud.speech.v1.IRecognitionConfig = {
        encoding: 'WEBM_OPUS' as never,
        sampleRateHertz: 48000, // WebM Opus default
        languageCode: 'vi-VN', // Vietnamese
        alternativeLanguageCodes: ['en-US'], // Fallback to English
        enableAutomaticPunctuation: true,
        enableWordTimeOffsets: true,
        enableWordConfidence: true,
        diarizationConfig: {
          enableSpeakerDiarization: true,
          minSpeakerCount: 2,
          maxSpeakerCount: 2,
        },
        model: 'latest_long',
      };

      const audio: protos.google.cloud.speech.v1.IRecognitionAudio = {
        content: audioBuffer.toString('base64'),
      };

      const request: protos.google.cloud.speech.v1.IRecognizeRequest = {
        config,
        audio,
      };

      // Use recognize for short audio (<1 min) or longRunningRecognize for longer
      const [response] = await client.recognize(request);

      return this.processResponse(response);
    }, 'GoogleSTT.transcribe');
  }

  /**
   * Transcribe long audio (>1 minute) using async operation
   */
  async transcribeLong(audioBuffer: Buffer): Promise<TranscriptionResult> {
    this.logger.log(
      `Starting long transcription for ${audioBuffer.length} bytes`,
    );

    return this.retryService.execute(async () => {
      const client = this.getClient();

      const config: protos.google.cloud.speech.v1.IRecognitionConfig = {
        encoding: 'WEBM_OPUS' as never,
        sampleRateHertz: 48000,
        languageCode: 'vi-VN',
        alternativeLanguageCodes: ['en-US'],
        enableAutomaticPunctuation: true,
        enableWordTimeOffsets: true,
        enableWordConfidence: true,
        diarizationConfig: {
          enableSpeakerDiarization: true,
          minSpeakerCount: 2,
          maxSpeakerCount: 2,
        },
        model: 'latest_long',
      };

      const audio: protos.google.cloud.speech.v1.IRecognitionAudio = {
        content: audioBuffer.toString('base64'),
      };

      const request: protos.google.cloud.speech.v1.ILongRunningRecognizeRequest =
        {
          config,
          audio,
        };

      const [operation] = await client.longRunningRecognize(request);
      const [response] = await operation.promise();

      return this.processResponse(
        response as protos.google.cloud.speech.v1.IRecognizeResponse,
      );
    }, 'GoogleSTT.transcribeLong');
  }

  private processResponse(
    response: protos.google.cloud.speech.v1.IRecognizeResponse,
  ): TranscriptionResult {
    const segments: TranscriptSegment[] = [];
    let fullText = '';
    let lastEndMs = 0;

    if (!response.results || response.results.length === 0) {
      this.logger.warn('No transcription results returned');
      return { segments: [], fullText: '', durationMs: 0 };
    }

    for (const result of response.results) {
      const alternative = result.alternatives?.[0];
      if (!alternative) continue;

      const words = alternative.words || [];

      // Group words into segments by speaker (simple grouping)
      let currentSegmentWords: typeof words = [];
      let currentSpeaker: number | null = null;
      let segmentStartMs = 0;

      for (const word of words) {
        const speakerTag = word.speakerTag || 1;

        if (currentSpeaker !== null && currentSpeaker !== speakerTag) {
          // Speaker changed, create segment
          if (currentSegmentWords.length > 0) {
            segments.push(
              this.createSegment(
                currentSegmentWords,
                currentSpeaker,
                segmentStartMs,
              ),
            );
          }
          currentSegmentWords = [];
          segmentStartMs = this.getTimeMs(word.startTime);
        }

        if (currentSpeaker === null) {
          segmentStartMs = this.getTimeMs(word.startTime);
        }

        currentSpeaker = speakerTag;
        currentSegmentWords.push(word);
        lastEndMs = this.getTimeMs(word.endTime);
      }

      // Add final segment
      if (currentSegmentWords.length > 0 && currentSpeaker !== null) {
        segments.push(
          this.createSegment(
            currentSegmentWords,
            currentSpeaker,
            segmentStartMs,
          ),
        );
      }

      fullText += (alternative.transcript || '') + ' ';
    }

    this.logger.log(
      `Transcription complete: ${segments.length} segments, ${lastEndMs}ms duration`,
    );

    return {
      segments,
      fullText: fullText.trim(),
      durationMs: lastEndMs,
    };
  }

  private createSegment(
    words: protos.google.cloud.speech.v1.IWordInfo[],
    speakerTag: number,
    startMs: number,
  ): TranscriptSegment {
    const text = words.map((w) => w.word).join(' ');
    const endMs = this.getTimeMs(words[words.length - 1]?.endTime);
    const avgConfidence =
      words.reduce((sum, w) => sum + (w.confidence || 0), 0) / words.length;

    return {
      speaker: speakerTag === 1 ? 'Doctor' : 'Patient',
      text,
      startMs,
      endMs,
      confidence: avgConfidence,
    };
  }

  private getTimeMs(
    time: protos.google.protobuf.IDuration | null | undefined,
  ): number {
    if (!time) return 0;
    const seconds = Number(time.seconds || 0);
    const nanos = Number(time.nanos || 0);
    return Math.round(seconds * 1000 + nanos / 1000000);
  }
}
