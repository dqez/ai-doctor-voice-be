import { MedicalRecord } from '../../generated/prisma/client';

/**
 * DTO for analysis response to frontend
 * Ensures consistent field names between backend and frontend
 */
export class AnalysisResponseDto {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  diagnosis: string;
  icdCodes: Array<{ code: string; description: string }>;
  status: string;
  updatedAt: string;

  static fromMedicalRecord(record: MedicalRecord): AnalysisResponseDto {
    // Parse icdCodes from JSON if needed
    let parsedIcdCodes: Array<{ code: string; description: string }> = [];

    if (record.icdCodes) {
      // Handle different JSON serialization formats
      if (typeof record.icdCodes === 'string') {
        try {
          parsedIcdCodes = JSON.parse(record.icdCodes);
        } catch {
          parsedIcdCodes = [];
        }
      } else if (Array.isArray(record.icdCodes)) {
        parsedIcdCodes = record.icdCodes as Array<{
          code: string;
          description: string;
        }>;
      }
    }

    return {
      subjective: record.subjective || '',
      objective: record.objective || '',
      assessment: record.assessment || '',
      plan: record.plan || '',
      diagnosis: record.diagnosis || '',
      icdCodes: parsedIcdCodes,
      status: record.status,
      updatedAt: record.updatedAt.toISOString(),
    };
  }
}
