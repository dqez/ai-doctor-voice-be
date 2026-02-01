import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SessionResponseDto } from './dto/session-response.dto';

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(dto: CreateSessionDto): Promise<SessionResponseDto> {
    // Verify patient exists
    const patient = await this.prisma.user.findUnique({
      where: { id: dto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Calculate visit number (count existing sessions + 1)
    const existingSessions = await this.prisma.examinationSession.count({
      where: { patientId: dto.patientId },
    });

    const visitNumber = existingSessions + 1;

    // Create session
    return this.prisma.examinationSession.create({
      data: {
        patientId: dto.patientId,
        visitNumber,
        status: 'active',
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async getRecentSessions(): Promise<SessionResponseDto[]> {
    return await this.prisma.examinationSession.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: 20,
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }
}
