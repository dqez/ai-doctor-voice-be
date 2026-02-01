import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { RetryService } from '../common/retry.service';

export interface SoapAnalysis {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  diagnosis: string;
  icdCodes: Array<{ code: string; description: string }>;
}

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private client: GoogleGenAI | null = null;

  constructor(private readonly retryService: RetryService) {}

  private getClient(): GoogleGenAI {
    if (!this.client) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is not set');
      }
      this.client = new GoogleGenAI({ apiKey });
    }
    return this.client;
  }

  /**
   * Analyze transcript and generate SOAP notes with ICD-10 codes
   * @param transcript - Full transcript text
   * @returns SOAP analysis with ICD-10 codes
   */
  async analyzeTranscript(transcript: string): Promise<SoapAnalysis> {
    this.logger.log('Starting Gemini analysis...');

    return this.retryService.execute(async () => {
      const client = this.getClient();
      const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

      const prompt = this.buildAnalysisPrompt(transcript);

      const result = await client.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = result.text || '';

      this.logger.debug(`Gemini raw response: ${responseText}`);

      return this.parseResponse(responseText);
    }, 'Gemini.analyzeTranscript');
  }

  /**
   * Build the analysis prompt for Gemini
   */
  private buildAnalysisPrompt(transcript: string): string {
    return `You are a medical AI assistant helping doctors create clinical documentation.

Analyze the following doctor-patient conversation transcript and generate structured clinical notes.

## Transcript:
${transcript}

## Instructions:
1. Extract relevant medical information from the conversation
2. Generate SOAP notes (Subjective, Objective, Assessment, Plan)
3. Identify the primary diagnosis
4. Suggest appropriate ICD-10 codes based on the symptoms and diagnosis

## Output Format:
Return a JSON object with this exact structure:
{
  "subjective": "Patient's chief complaint, history of present illness, symptoms in their own words, relevant medical/social/family history",
  "objective": "Vital signs, physical examination findings, lab results, observations made during the visit",
  "assessment": "Clinical assessment, differential diagnoses, medical decision making",
  "plan": "Treatment plan, medications, follow-up instructions, referrals",
  "diagnosis": "Primary diagnosis",
  "icdCodes": [
    { "code": "ICD-10 code", "description": "Description of the diagnosis" }
  ]
}

## Important:
- Be concise but comprehensive
- Use professional medical terminology
- Include at least 1-3 relevant ICD-10 codes
- If information is not available in the transcript, write "Not documented"
- Respond ONLY with the JSON object, no additional text`;
  }

  /**
   * Parse Gemini response into SoapAnalysis
   */
  private parseResponse(responseText: string): SoapAnalysis {
    try {
      // Clean up response if needed
      let cleaned = responseText.trim();

      // Remove markdown code blocks if present
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.slice(7);
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.slice(3);
      }
      if (cleaned.endsWith('```')) {
        cleaned = cleaned.slice(0, -3);
      }

      const parsed = JSON.parse(cleaned.trim());

      // Validate required fields
      return {
        subjective: parsed.subjective || 'Not documented',
        objective: parsed.objective || 'Not documented',
        assessment: parsed.assessment || 'Not documented',
        plan: parsed.plan || 'Not documented',
        diagnosis: parsed.diagnosis || 'Not documented',
        icdCodes: Array.isArray(parsed.icdCodes) ? parsed.icdCodes : [],
      };
    } catch (error) {
      this.logger.error(`Failed to parse Gemini response: ${error}`);
      this.logger.debug(`Raw response: ${responseText}`);

      // Return fallback response
      return {
        subjective:
          'Error parsing AI response. Please review transcript manually.',
        objective: 'Not documented',
        assessment: 'AI analysis failed',
        plan: 'Manual review required',
        diagnosis: 'Not documented',
        icdCodes: [],
      };
    }
  }
}
