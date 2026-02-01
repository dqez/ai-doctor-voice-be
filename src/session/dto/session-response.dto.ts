export class SessionPatientResponseDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export class SessionResponseDto {
  id: string;
  patientId: string | null;
  visitNumber: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;

  patient?: SessionPatientResponseDto | null;
}
